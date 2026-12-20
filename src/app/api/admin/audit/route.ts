import { NextResponse } from "next/server";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool } from "@/lib/db";

export async function GET() {
  const auth = await requireApiPermission("audit:view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query(
      `SELECT id, actor_email, action, target_type, target_id, details, created_at
       FROM audit_logs
       ORDER BY created_at DESC
       LIMIT 50`
    );
    return NextResponse.json({ logs: res.rows });
  } catch (err) {
    return handleApiError(err);
  }
}
