import { NextResponse } from "next/server";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { computeQuoteTotals, QuoteState } from "@/lib/quoteData";

export async function GET() {
  const auth = await requireApiPermission("quotes:view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query(
      `SELECT
        id, quote_no, TO_CHAR(quote_date, 'YYYY-MM-DD') AS quote_date,
        client_name, client_phone, client_email, client_site,
        subject, project_title, total_amount, gst_percent, data,
        created_at, updated_at
       FROM quotes
       ORDER BY updated_at DESC
       LIMIT 100`
    );
    return NextResponse.json({ quotes: res.rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  const auth = await requireApiPermission("quotes:edit");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const body = (await req.json()) as { data?: QuoteState };
    const q = body.data;
    if (!q || !q.qNo?.trim()) {
      return NextResponse.json(
        { error: "Quote reference number and data are required." },
        { status: 400 }
      );
    }

    const totals = computeQuoteTotals(q);
    const quoteDate = /^\d{4}-\d{2}-\d{2}$/.test(q.qDate || "")
      ? q.qDate
      : new Date().toISOString().slice(0, 10);

    const pool = getPool();
    const res = await pool.query(
      `INSERT INTO quotes (
        quote_no, quote_date, client_name, client_phone, client_email,
        client_site, subject, project_title, total_amount, gst_percent,
        data, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING
        id, quote_no, TO_CHAR(quote_date, 'YYYY-MM-DD') AS quote_date,
        client_name, client_phone, client_email, client_site,
        subject, project_title, total_amount, gst_percent, data,
        created_at, updated_at`,
      [
        q.qNo.trim(),
        quoteDate,
        q.cName?.trim() || "",
        q.cPhone?.trim() || "",
        q.cEmail?.trim() || "",
        q.cSite?.trim() || "",
        q.subject?.trim() || "",
        q.qTitle?.trim() || "",
        totals.total,
        Number(q.gst) || 0,
        JSON.stringify(q),
        auth.user.id,
      ]
    );

    const saved = res.rows[0];
    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "create_quote",
      targetType: "quote",
      targetId: saved.id,
      details: { quote_no: saved.quote_no, client_name: saved.client_name },
    });

    return NextResponse.json({ quote: saved }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
