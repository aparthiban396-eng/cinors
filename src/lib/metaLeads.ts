import { ensureSchema, getPool } from "./db";
import { normalizePhone } from "./phone";

const META_GRAPH_VERSION = "v21.0";
const DEFAULT_META_PAGE_ID = "61596786736859";

interface MetaFieldData {
  name?: string;
  values?: string[];
}

export interface MetaLeadNode {
  id: string;
  created_time?: string;
  field_data?: MetaFieldData[];
  ad_name?: string;
  campaign_name?: string;
  form_id?: string;
}

interface MetaPageAccount {
  id: string;
  name?: string;
  access_token?: string;
}

interface MetaLeadgenForm {
  id: string;
  name?: string;
  status?: string;
}

async function metaGet<T>(path: string, accessToken: string): Promise<T> {
  const sep = path.includes("?") ? "&" : "?";
  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${path}${sep}access_token=${encodeURIComponent(
    accessToken
  )}`;
  const res = await fetch(url, { cache: "no-store" });
  const json = (await res.json()) as T & {
    error?: { message?: string; code?: number };
  };
  if (!res.ok || json.error) {
    throw new Error(
      json.error?.message || `Meta Graph API error (${res.status})`
    );
  }
  return json;
}

export function mapMetaFieldData(
  lead: MetaLeadNode,
  formName?: string
): {
  externalId: string;
  name: string;
  phone: string;
  email: string | null;
  location: string;
  dimensions: string | null;
  service: string;
  stage: string;
  utmCampaign: string | null;
  notes: string;
  createdAt: Date;
} {
  const fields = new Map<string, string>();
  const extraParts: string[] = [];

  for (const item of lead.field_data || []) {
    const key = (item.name || "").trim().toLowerCase();
    const val = (item.values || []).filter(Boolean).join(", ").trim();
    if (!key || !val) continue;
    fields.set(key, val);

    if (
      ![
        "full_name",
        "name",
        "first_name",
        "last_name",
        "phone_number",
        "phone",
        "mobile",
        "email",
        "city",
        "location",
        "state",
      ].includes(key)
    ) {
      extraParts.push(`${item.name}: ${val}`);
    }
  }

  const fullName =
    fields.get("full_name") ||
    fields.get("name") ||
    [fields.get("first_name"), fields.get("last_name")]
      .filter(Boolean)
      .join(" ") ||
    "Meta Lead";

  const phone =
    fields.get("phone_number") ||
    fields.get("phone") ||
    fields.get("mobile") ||
    "Not provided";

  const email = fields.get("email") || null;
  const location =
    fields.get("city") ||
    fields.get("location") ||
    fields.get("state") ||
    "Tamil Nadu (Meta Form)";

  const service =
    fields.get("service") ||
    fields.get("roofing_type") ||
    fields.get("project_type") ||
    "Meta Instant Form Enquiry";

  const dimensions =
    fields.get("dimensions") ||
    fields.get("area") ||
    fields.get("size") ||
    null;

  const metaNoteLines = [
    formName ? `Form: ${formName}` : null,
    lead.campaign_name ? `Campaign: ${lead.campaign_name}` : null,
    lead.ad_name ? `Ad: ${lead.ad_name}` : null,
    ...extraParts,
  ].filter(Boolean);

  const createdAt = lead.created_time ? new Date(lead.created_time) : new Date();

  return {
    externalId: `meta_lead_${lead.id}`,
    name: fullName,
    phone,
    email,
    location,
    dimensions,
    service,
    stage: "Meta Lead Form",
    utmCampaign: lead.campaign_name || formName || null,
    notes: metaNoteLines.join(" | "),
    createdAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt,
  };
}

export async function insertMetaLeadIntoDb(
  lead: MetaLeadNode,
  formName?: string
): Promise<boolean> {
  await ensureSchema();
  const pool = getPool();
  const mapped = mapMetaFieldData(lead, formName);

  const phoneNormalized = normalizePhone(mapped.phone);

  const res = await pool.query(
    `INSERT INTO leads (
      name, phone, phone_normalized, email, location, dimensions, service, stage,
      source_form, utm_source, utm_medium, utm_campaign, external_id,
      status, notes, created_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'meta_instant_form', 'meta', 'lead_ad', $9, $10, 'new', $11, $12)
    ON CONFLICT (external_id) DO NOTHING
    RETURNING id`,
    [
      mapped.name,
      mapped.phone,
      phoneNormalized,
      mapped.email,
      mapped.location,
      mapped.dimensions,
      mapped.service,
      mapped.stage,
      mapped.utmCampaign,
      mapped.externalId,
      mapped.notes,
      mapped.createdAt.toISOString(),
    ]
  );

  return (res.rowCount ?? 0) > 0;
}

export async function syncMetaInstantFormLeads(): Promise<{
  pageId: string;
  pageName: string;
  formsChecked: number;
  leadsFetched: number;
  insertedCount: number;
}> {
  const accessToken = process.env.META_ACCESS_TOKEN?.trim() || "";
  if (!accessToken) {
    throw new Error("META_ACCESS_TOKEN is not configured.");
  }

  const configuredPageId = process.env.META_PAGE_ID?.trim();
  let pageId = configuredPageId || DEFAULT_META_PAGE_ID;
  let pageName = "Cinors Structures";
  let pageToken = accessToken;

  // Discover Page ID + Page Access Token from /me/accounts when available
  try {
    const accountsRes = await metaGet<{ data?: MetaPageAccount[] }>(
      "me/accounts?fields=id,name,access_token&limit=25",
      accessToken
    );
    const pages = accountsRes.data || [];
    if (pages.length > 0) {
      const target =
        (configuredPageId
          ? pages.find((p) => p.id === configuredPageId)
          : pages.find((p) => p.id === DEFAULT_META_PAGE_ID)) || pages[0];
      pageId = target.id;
      pageName = target.name || pageName;
      if (target.access_token) {
        pageToken = target.access_token;
      }
    }
  } catch {
    // Fall back to configured or default pageId with main token
  }

  const formsRes = await metaGet<{ data?: MetaLeadgenForm[] }>(
    `${pageId}/leadgen_forms?fields=id,name,status&limit=25`,
    pageToken
  );
  const forms = formsRes.data || [];

  let leadsFetched = 0;
  let insertedCount = 0;

  for (const form of forms) {
    const leadsRes = await metaGet<{ data?: MetaLeadNode[] }>(
      `${form.id}/leads?fields=id,created_time,field_data,ad_name,campaign_name&limit=50`,
      pageToken
    );
    const items = leadsRes.data || [];
    leadsFetched += items.length;
    for (const item of items) {
      const inserted = await insertMetaLeadIntoDb(item, form.name);
      if (inserted) insertedCount += 1;
    }
  }

  return {
    pageId,
    pageName,
    formsChecked: forms.length,
    leadsFetched,
    insertedCount,
  };
}

export async function fetchAndSaveMetaLeadById(
  leadgenId: string
): Promise<boolean> {
  const accessToken = process.env.META_ACCESS_TOKEN?.trim() || "";
  if (!accessToken) {
    throw new Error("META_ACCESS_TOKEN is not configured.");
  }

  const lead = await metaGet<MetaLeadNode>(
    `${encodeURIComponent(
      leadgenId
    )}?fields=id,created_time,field_data,ad_name,campaign_name,form_id`,
    accessToken
  );
  return insertMetaLeadIntoDb(lead);
}
