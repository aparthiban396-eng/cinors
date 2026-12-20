import { SignJWT, importPKCS8 } from "jose";

export interface Ga4ConfigStatus {
  configured: boolean;
  propertyId?: string;
  missing: string[];
}

export interface Ga4ReportData {
  configured: true;
  propertyId: string;
  rangeDays: number;
  totals: {
    activeUsers: number;
    sessions: number;
    screenPageViews: number;
    averageSessionDuration: number;
    engagementRate: number;
    conversions: number;
  };
  daily: {
    date: string;
    activeUsers: number;
    sessions: number;
    views: number;
  }[];
  channels: {
    channel: string;
    sessions: number;
    users: number;
    conversions: number;
  }[];
  topPages: {
    path: string;
    views: number;
    users: number;
  }[];
  devices: {
    device: string;
    sessions: number;
  }[];
}

interface ServiceAccountCreds {
  client_email: string;
  private_key: string;
}

function getGa4Credentials(): {
  propertyId: string | null;
  creds: ServiceAccountCreds | null;
  missing: string[];
} {
  const propertyId = process.env.GA4_PROPERTY_ID?.trim() || null;
  const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  const missing: string[] = [];

  if (!propertyId) missing.push("GA4_PROPERTY_ID");

  let creds: ServiceAccountCreds | null = null;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Partial<ServiceAccountCreds>;
      if (parsed.client_email && parsed.private_key) {
        creds = {
          client_email: parsed.client_email,
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // Fall back to individual vars if JSON is malformed
    }
  }

  if (!creds) {
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
    const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();
    if (email && key) {
      creds = {
        client_email: email,
        private_key: key.replace(/\\n/g, "\n"),
      };
    } else {
      missing.push("GOOGLE_SERVICE_ACCOUNT_JSON");
    }
  }

  return { propertyId, creds, missing };
}

export function getGa4ConfigStatus(): Ga4ConfigStatus {
  const { propertyId, missing } = getGa4Credentials();
  return {
    configured: missing.length === 0,
    propertyId: propertyId || undefined,
    missing,
  };
}

async function getGoogleAccessToken(creds: ServiceAccountCreds): Promise<string> {
  const privateKey = await importPKCS8(creds.private_key, "RS256");
  const jwt = await new SignJWT({
    scope: "https://www.googleapis.com/auth/analytics.readonly",
  })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(creds.client_email)
    .setSubject(creds.client_email)
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt()
    .setExpirationTime("55m")
    .sign(privateKey);

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    throw new Error(`Google OAuth failed (${tokenRes.status}): ${text}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error("Google OAuth returned no access_token");
  }
  return tokenData.access_token;
}

interface Ga4RunReportResponse {
  rows?: {
    dimensionValues?: { value?: string }[];
    metricValues?: { value?: string }[];
  }[];
}

async function runGa4Report(
  propertyId: string,
  accessToken: string,
  body: Record<string, unknown>
): Promise<Ga4RunReportResponse> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(
      propertyId
    )}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GA4 API error (${res.status}): ${text}`);
  }

  return (await res.json()) as Ga4RunReportResponse;
}

export async function fetchGa4Analytics(
  rangeDays: number
): Promise<Ga4ReportData | { configured: false; missing: string[] }> {
  const { propertyId, creds, missing } = getGa4Credentials();
  if (!propertyId || !creds || missing.length > 0) {
    return { configured: false, missing };
  }

  const accessToken = await getGoogleAccessToken(creds);
  const dateRanges = [{ startDate: `${rangeDays}daysAgo`, endDate: "today" }];

  const [totalsRes, dailyRes, channelsRes, pagesRes, devicesRes] =
    await Promise.all([
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
          { name: "averageSessionDuration" },
          { name: "engagementRate" },
          { name: "conversions" },
        ],
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: "date" }],
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
        ],
        orderBys: [{ dimension: { dimensionName: "date" } }],
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [
          { name: "sessions" },
          { name: "activeUsers" },
          { name: "conversions" },
        ],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 8,
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 10,
      }),
      runGa4Report(propertyId, accessToken, {
        dateRanges,
        dimensions: [{ name: "deviceCategory" }],
        metrics: [{ name: "sessions" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      }),
    ]);

  const totalRow = totalsRes.rows?.[0]?.metricValues || [];
  const num = (v?: string) => Number(v || 0);

  return {
    configured: true,
    propertyId,
    rangeDays,
    totals: {
      activeUsers: num(totalRow[0]?.value),
      sessions: num(totalRow[1]?.value),
      screenPageViews: num(totalRow[2]?.value),
      averageSessionDuration: num(totalRow[3]?.value),
      engagementRate: num(totalRow[4]?.value),
      conversions: num(totalRow[5]?.value),
    },
    daily: (dailyRes.rows || []).map((r) => {
      const raw = r.dimensionValues?.[0]?.value || "";
      const formatted =
        raw.length === 8
          ? `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
          : raw;
      return {
        date: formatted,
        activeUsers: num(r.metricValues?.[0]?.value),
        sessions: num(r.metricValues?.[1]?.value),
        views: num(r.metricValues?.[2]?.value),
      };
    }),
    channels: (channelsRes.rows || []).map((r) => ({
      channel: r.dimensionValues?.[0]?.value || "Unknown",
      sessions: num(r.metricValues?.[0]?.value),
      users: num(r.metricValues?.[1]?.value),
      conversions: num(r.metricValues?.[2]?.value),
    })),
    topPages: (pagesRes.rows || []).map((r) => ({
      path: r.dimensionValues?.[0]?.value || "/",
      views: num(r.metricValues?.[0]?.value),
      users: num(r.metricValues?.[1]?.value),
    })),
    devices: (devicesRes.rows || []).map((r) => ({
      device: r.dimensionValues?.[0]?.value || "unknown",
      sessions: num(r.metricValues?.[0]?.value),
    })),
  };
}
