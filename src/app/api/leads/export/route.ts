import { NextResponse } from "next/server";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { isValidLeadStatus } from "@/lib/rbac";

function escapeCsvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: Request) {
  const auth = await requireApiPermission("leads:export");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const pool = getPool();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (status && status !== "all" && isValidLeadStatus(status)) {
      values.push(status);
      conditions.push(`l.status = $${values.length}`);
    }

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(
        `(l.name ILIKE $${idx} OR l.phone ILIKE $${idx} OR l.location ILIKE $${idx} OR COALESCE(l.email, '') ILIKE $${idx})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const res = await pool.query(
      `SELECT
        l.id, l.created_at, l.status, l.name, l.phone, l.email, l.location,
        l.dimensions, l.service, l.stage, l.source_form, l.source_page_url,
        l.utm_source, l.utm_campaign, u.name AS assigned_to,
        TO_CHAR(l.follow_up_date, 'YYYY-MM-DD') AS follow_up_date,
        l.estimated_value, l.photos_received, l.site_visit_done, l.drawing_issued,
        l.notes
       FROM leads l
       LEFT JOIN admin_users u ON u.id = l.assigned_to
       ${whereClause}
       ORDER BY l.created_at DESC`,
      values
    );

    const headers = [
      "ID",
      "Created At",
      "Status",
      "Name",
      "Phone",
      "Email",
      "Location",
      "Dimensions",
      "Service",
      "Stage",
      "Source Form",
      "Source Page URL",
      "UTM Source",
      "UTM Campaign",
      "Assigned To",
      "Follow-Up Date",
      "Estimated Value (INR)",
      "Photos Received",
      "Site Visit Done",
      "Drawing Issued",
      "Notes",
    ];

    const lines = [
      headers.join(","),
      ...res.rows.map((row) =>
        [
          row.id,
          row.created_at ? new Date(row.created_at).toISOString() : "",
          row.status,
          row.name,
          row.phone,
          row.email,
          row.location,
          row.dimensions,
          row.service,
          row.stage,
          row.source_form,
          row.source_page_url,
          row.utm_source,
          row.utm_campaign,
          row.assigned_to,
          row.follow_up_date,
          row.estimated_value,
          row.photos_received ? "Yes" : "No",
          row.site_visit_done ? "Yes" : "No",
          row.drawing_issued ? "Yes" : "No",
          row.notes,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "export_leads_csv",
      targetType: "lead",
      details: { count: res.rowCount },
    });

    const csv = lines.join("\r\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="cinors-leads-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
