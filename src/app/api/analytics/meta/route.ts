import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/api-auth";
import { fetchMetaAdsAnalytics } from "@/lib/metaAds";

export async function GET(req: Request) {
  const auth = await requireApiPermission("analytics:view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const presetParam = searchParams.get("preset") || "last_30d";
    const datePreset =
      presetParam === "last_7d" ||
      presetParam === "last_30d" ||
      presetParam === "last_90d"
        ? presetParam
        : "last_30d";

    const report = await fetchMetaAdsAnalytics(datePreset);
    return NextResponse.json(report);
  } catch (err) {
    console.error("[Meta Ads Analytics Error]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to fetch Meta Ads data.",
      },
      { status: 502 }
    );
  }
}
