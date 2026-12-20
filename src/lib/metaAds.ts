const DEFAULT_META_AD_ACCOUNT_ID = "1444694454502505";
const META_GRAPH_VERSION = "v21.0";

export interface MetaAdsReportData {
  configured: true;
  adAccountId: string;
  currency: string;
  datePreset: "last_7d" | "last_30d" | "last_90d";
  totals: {
    spend: number;
    reach: number;
    impressions: number;
    clicks: number;
    ctr: number;
    cpc: number;
    leads: number;
    formLeads: number;
    costPerLead: number;
  };
  daily: {
    date: string;
    spend: number;
    clicks: number;
    impressions: number;
    leads: number;
  }[];
  campaigns: {
    id: string;
    name: string;
    status: string;
    objective: string;
    spend: number;
    reach: number;
    impressions: number;
    clicks: number;
    ctr: number;
    leads: number;
    formLeads: number;
    costPerLead: number;
  }[];
}

interface MetaAction {
  action_type?: string;
  value?: string;
}

interface MetaInsightRow {
  campaign_id?: string;
  campaign_name?: string;
  objective?: string;
  spend?: string;
  reach?: string;
  impressions?: string;
  clicks?: string;
  ctr?: string;
  cpc?: string;
  date_start?: string;
  actions?: MetaAction[];
}

interface MetaCampaignRow {
  id: string;
  name?: string;
  status?: string;
  effective_status?: string;
  objective?: string;
}

function extractActionValue(actions: MetaAction[] | undefined, type: string): number {
  if (!actions || actions.length === 0) return 0;
  const match = actions.find((a) => a.action_type === type);
  return match ? Number(match.value || 0) : 0;
}

function extractLeadCount(actions?: MetaAction[]): number {
  if (!actions || actions.length === 0) return 0;
  const preferredOrder = [
    "lead",
    "onsite_conversion.lead_grouped",
    "offsite_conversion.fb_pixel_lead",
  ];
  for (const type of preferredOrder) {
    const val = extractActionValue(actions, type);
    if (val > 0) return val;
  }
  return 0;
}

async function metaGraphGet<T>(path: string, accessToken: string): Promise<T> {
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

export async function fetchMetaAdsAnalytics(
  datePreset: "last_7d" | "last_30d" | "last_90d"
): Promise<MetaAdsReportData | { configured: false; missing: string[]; adAccountId: string }> {
  const accessToken = process.env.META_ACCESS_TOKEN?.trim() || "";
  const rawAccountId =
    process.env.META_AD_ACCOUNT_ID?.trim() || DEFAULT_META_AD_ACCOUNT_ID;
  const adAccountId = rawAccountId.replace(/^act_/, "");

  if (!accessToken) {
    return {
      configured: false,
      missing: ["META_ACCESS_TOKEN"],
      adAccountId,
    };
  }

  const fields =
    "campaign_id,campaign_name,objective,spend,reach,impressions,clicks,ctr,cpc,actions";

  const [accountInfo, summaryRes, campaignsInsightRes, campaignsMetaRes, dailyRes] =
    await Promise.all([
      metaGraphGet<{ currency?: string }>(
        `act_${adAccountId}?fields=currency,name`,
        accessToken
      ),
      metaGraphGet<{ data?: MetaInsightRow[] }>(
        `act_${adAccountId}/insights?date_preset=${datePreset}&use_unified_attribution_setting=true&fields=spend,reach,impressions,clicks,ctr,cpc,actions`,
        accessToken
      ),
      metaGraphGet<{ data?: MetaInsightRow[] }>(
        `act_${adAccountId}/insights?level=campaign&date_preset=${datePreset}&use_unified_attribution_setting=true&fields=${fields}&limit=25`,
        accessToken
      ),
      metaGraphGet<{ data?: MetaCampaignRow[] }>(
        `act_${adAccountId}/campaigns?fields=id,name,status,effective_status,objective&limit=50`,
        accessToken
      ),
      metaGraphGet<{ data?: MetaInsightRow[] }>(
        `act_${adAccountId}/insights?date_preset=${datePreset}&use_unified_attribution_setting=true&time_increment=1&fields=spend,impressions,clicks,actions&limit=90`,
        accessToken
      ),
    ]);

  const s = summaryRes.data?.[0] || {};
  const totalSpend = Number(s.spend || 0);
  const totalLeads = extractLeadCount(s.actions);
  const totalFormLeads = extractActionValue(
    s.actions,
    "onsite_conversion.lead_grouped"
  );

  const statusMap = new Map<string, MetaCampaignRow>();
  for (const c of campaignsMetaRes.data || []) {
    statusMap.set(c.id, c);
  }

  const campaigns = (campaignsInsightRes.data || [])
    .map((row) => {
      const spend = Number(row.spend || 0);
      const leads = extractLeadCount(row.actions);
      const formLeads = extractActionValue(
        row.actions,
        "onsite_conversion.lead_grouped"
      );
      const meta = row.campaign_id ? statusMap.get(row.campaign_id) : undefined;
      return {
        id: row.campaign_id || row.campaign_name || "unknown",
        name: row.campaign_name || meta?.name || "Unnamed Campaign",
        status: meta?.effective_status || meta?.status || "UNKNOWN",
        objective: row.objective || meta?.objective || "—",
        spend,
        reach: Number(row.reach || 0),
        impressions: Number(row.impressions || 0),
        clicks: Number(row.clicks || 0),
        ctr: Number(row.ctr || 0),
        leads,
        formLeads,
        costPerLead: leads > 0 ? spend / leads : 0,
      };
    })
    .sort((a, b) => b.spend - a.spend);

  const daily = (dailyRes.data || []).map((row) => ({
    date: row.date_start || "",
    spend: Number(row.spend || 0),
    clicks: Number(row.clicks || 0),
    impressions: Number(row.impressions || 0),
    leads: extractLeadCount(row.actions),
  }));

  return {
    configured: true,
    adAccountId,
    currency: accountInfo.currency || "INR",
    datePreset,
    totals: {
      spend: totalSpend,
      reach: Number(s.reach || 0),
      impressions: Number(s.impressions || 0),
      clicks: Number(s.clicks || 0),
      ctr: Number(s.ctr || 0),
      cpc: Number(s.cpc || 0),
      leads: totalLeads,
      formLeads: totalFormLeads,
      costPerLead: totalLeads > 0 ? totalSpend / totalLeads : 0,
    },
    daily,
    campaigns,
  };
}
