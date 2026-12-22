import { NextResponse } from "next/server";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { computeQuoteTotals, QuoteState } from "@/lib/quoteData";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("quotes:edit");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const quoteId = Number(id);
    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      return NextResponse.json({ error: "Invalid quote ID" }, { status: 400 });
    }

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
      `UPDATE quotes
       SET quote_no = $1,
           quote_date = $2,
           client_name = $3,
           client_phone = $4,
           client_email = $5,
           client_site = $6,
           subject = $7,
           project_title = $8,
           total_amount = $9,
           gst_percent = $10,
           data = $11,
           updated_at = NOW()
       WHERE id = $12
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
        quoteId,
      ]
    );

    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "update_quote",
      targetType: "quote",
      targetId: quoteId,
      details: { quote_no: q.qNo },
    });

    return NextResponse.json({ quote: res.rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("quotes:delete");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const quoteId = Number(id);
    if (!Number.isInteger(quoteId) || quoteId <= 0) {
      return NextResponse.json({ error: "Invalid quote ID" }, { status: 400 });
    }

    const pool = getPool();
    const res = await pool.query(
      `DELETE FROM quotes WHERE id = $1 RETURNING id, quote_no`,
      [quoteId]
    );

    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "delete_quote",
      targetType: "quote",
      targetId: quoteId,
      details: res.rows[0],
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
