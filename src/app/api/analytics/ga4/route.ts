import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/api-auth";
import { fetchGa4Analytics } from "@/lib/ga4";

export async function GET(req: Request) {
  const auth = await requireApiPermission("analytics:view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const daysParam = Number(searchParams.get("days") || "28");
    const rangeDays = [7, 28, 90].includes(daysParam) ? daysParam : 28;

    const report = await fetchGa4Analytics(rangeDays);
    return NextResponse.json(report);
  } catch (err) {
    console.error("[GA4 Analytics Error]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to fetch Google Analytics data.",
      },
      { status: 502 }
    );
  }
}
