import { NextResponse } from "next/server";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import {
  DatabaseNotConfiguredError,
  ensureSchema,
  getPool,
} from "@/lib/db";
import { isValidLeadStatus } from "@/lib/rbac";
import { normalizePhone } from "@/lib/phone";

const WEB3FORMS_KEY = "a479e76f-57bf-4088-822f-fbf39250b246";

interface CreateLeadBody {
  name?: string;
  phone?: string;
  email?: string;
  location?: string;
  dimensions?: string;
  service?: string;
  stage?: string;
  sourceForm?: string;
  sourcePageUrl?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  botcheck?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateLeadBody;

    // Honeypot check
    if (body.botcheck) {
      return NextResponse.json({ success: true });
    }

    const name = body.name?.trim() || "";
    const phone = body.phone?.trim() || "";
    const email = body.email?.trim() || "";
    const location = body.location?.trim() || "";
    const dimensions = body.dimensions?.trim() || "";
    const service =
      body.service?.trim() || "Complete Steel & Roofing (Design + Execution)";
    const stage = body.stage?.trim() || "Planning & Estimating";
    const sourceForm = body.sourceForm?.trim() || "website";
    const sourcePageUrl = body.sourcePageUrl?.trim() || "";
    const utmSource = body.utmSource?.trim() || "";
    const utmMedium = body.utmMedium?.trim() || "";
    const utmCampaign = body.utmCampaign?.trim() || "";

    if (!name || !phone || !location) {
      return NextResponse.json(
        { error: "Name, phone, and site location are required." },
        { status: 400 }
      );
    }

    let leadId: number | null = null;
    let dbSaved = false;

    try {
      await ensureSchema();
      const pool = getPool();
      const phoneNormalized = normalizePhone(phone);
      const insertRes = await pool.query<{ id: number }>(
        `INSERT INTO leads (
          name, phone, phone_normalized, email, location, dimensions, service, stage,
          source_form, source_page_url, utm_source, utm_medium, utm_campaign, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'new')
        RETURNING id`,
        [
          name,
          phone,
          phoneNormalized,
          email || null,
          location,
          dimensions || null,
          service,
          stage,
          sourceForm,
          sourcePageUrl || null,
          utmSource || null,
          utmMedium || null,
          utmCampaign || null,
        ]
      );
      leadId = insertRes.rows[0]?.id ?? null;
      dbSaved = true;
    } catch (dbErr) {
      if (!(dbErr instanceof DatabaseNotConfiguredError)) {
        console.error("[Lead DB Save Error]", dbErr);
      }
    }

    let emailForwarded = false;
    try {
      const w3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `New Estimate Request — ${name} | ${service} | ${location}`,
          from_name: "CINORS Website",
          name,
          phone,
          email: email || "Not provided",
          "Site Location": location,
          "Approx. Dimensions / Span": dimensions || "Not specified",
          "Service Required": service,
          "Current Stage": stage,
          ...(sourcePageUrl ? { "Source Page": sourcePageUrl } : {}),
          ...(utmSource ? { "UTM Source": utmSource } : {}),
          ...(utmCampaign ? { "UTM Campaign": utmCampaign } : {}),
          botcheck: "",
        }),
      });
      const w3Data = (await w3Res.json()) as { success?: boolean };
      emailForwarded = Boolean(w3Data.success);
    } catch (emailErr) {
      console.error("[Web3Forms Forward Error]", emailErr);
    }

    if (!dbSaved && !emailForwarded) {
      return NextResponse.json(
        { success: false, error: "Could not deliver enquiry." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      leadId,
      dbSaved,
      emailForwarded,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function GET(req: Request) {
  const auth = await requireApiPermission("leads:view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const pool = getPool();
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status")?.trim() || "";
    const service = searchParams.get("service")?.trim() || "";
    const followUp = searchParams.get("followUp")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";
    const limitParam = Number(searchParams.get("limit") || "100");
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 250)
      : 100;

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (status && status !== "all" && isValidLeadStatus(status)) {
      values.push(status);
      conditions.push(`l.status = $${values.length}`);
    }

    if (service && service !== "all") {
      values.push(service);
      conditions.push(`l.service = $${values.length}`);
    }

    if (followUp === "due_today") {
      conditions.push(`l.follow_up_date = CURRENT_DATE AND l.status NOT IN ('won', 'lost')`);
    } else if (followUp === "overdue") {
      conditions.push(`l.follow_up_date < CURRENT_DATE AND l.status NOT IN ('won', 'lost')`);
    } else if (followUp === "scheduled") {
      conditions.push(`l.follow_up_date IS NOT NULL AND l.status NOT IN ('won', 'lost')`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(
        `(l.name ILIKE $${idx} OR l.phone ILIKE $${idx} OR COALESCE(l.phone_normalized, '') ILIKE $${idx} OR l.location ILIKE $${idx} OR COALESCE(l.email, '') ILIKE $${idx} OR l.service ILIKE $${idx})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    values.push(limit);
    const leadsQuery = `
      WITH dup_counts AS (
        SELECT
          COALESCE(phone_normalized, NULLIF(RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 10), '')) AS norm_phone,
          COUNT(*)::int AS cnt
        FROM leads
        GROUP BY 1
      )
      SELECT
        l.id, l.name, l.phone, l.email, l.location, l.dimensions,
        l.service, l.stage, l.source_form, l.source_page_url,
        l.utm_source, l.utm_medium, l.utm_campaign,
        TO_CHAR(l.follow_up_date, 'YYYY-MM-DD') AS follow_up_date,
        l.estimated_value,
        l.photos_received, l.site_visit_done, l.drawing_issued,
        COALESCE(dc.cnt, 1)::int AS duplicate_count,
        l.status, l.assigned_to, u.name AS assigned_to_name,
        l.notes, l.created_at, l.updated_at
      FROM leads l
      LEFT JOIN admin_users u ON u.id = l.assigned_to
      LEFT JOIN dup_counts dc
        ON dc.norm_phone = COALESCE(l.phone_normalized, NULLIF(RIGHT(REGEXP_REPLACE(l.phone, '\\D', '', 'g'), 10), ''))
      ${whereClause}
      ORDER BY l.created_at DESC
      LIMIT $${values.length}
    `;

    const [leadsRes, summaryRes, byServiceRes, byDayRes] = await Promise.all([
      pool.query(leadsQuery, values),
      pool.query(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'new')::int AS new_count,
          COUNT(*) FILTER (WHERE status = 'contacted')::int AS contacted_count,
          COUNT(*) FILTER (WHERE status = 'quoted')::int AS quoted_count,
          COUNT(*) FILTER (WHERE status = 'won')::int AS won_count,
          COUNT(*) FILTER (WHERE status = 'lost')::int AS lost_count,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS last_7_days,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS last_30_days,
          COUNT(*) FILTER (WHERE follow_up_date = CURRENT_DATE AND status NOT IN ('won', 'lost'))::int AS due_today_count,
          COUNT(*) FILTER (WHERE follow_up_date < CURRENT_DATE AND status NOT IN ('won', 'lost'))::int AS overdue_count,
          COALESCE(SUM(estimated_value) FILTER (WHERE status IN ('new', 'contacted', 'quoted')), 0)::bigint AS pipeline_value,
          COALESCE(SUM(estimated_value) FILTER (WHERE status = 'won'), 0)::bigint AS won_value
        FROM leads
      `),
      pool.query(`
        SELECT service, COUNT(*)::int AS count
        FROM leads
        GROUP BY service
        ORDER BY count DESC
        LIMIT 8
      `),
      pool.query(`
        SELECT TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
               COUNT(*)::int AS count
        FROM leads
        WHERE created_at >= NOW() - INTERVAL '14 days'
        GROUP BY 1
        ORDER BY 1 ASC
      `),
    ]);

    return NextResponse.json({
      leads: leadsRes.rows,
      summary: summaryRes.rows[0],
      byService: byServiceRes.rows,
      byDay: byDayRes.rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
