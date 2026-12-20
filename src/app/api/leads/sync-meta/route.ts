import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/api-auth";
import { logAuditEvent } from "@/lib/db";
import { syncMetaInstantFormLeads } from "@/lib/metaLeads";

export async function POST() {
  const auth = await requireApiPermission("leads:edit");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const result = await syncMetaInstantFormLeads();

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "sync_meta_leads",
      targetType: "lead",
      details: result,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err) {
    console.error("[Meta Lead Sync Error]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to sync Meta Instant Form leads.",
      },
      { status: 502 }
    );
  }
}
