import { NextResponse } from "next/server";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { isValidLeadStatus } from "@/lib/rbac";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("leads:edit");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const leadId = Number(id);
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
    }

    const body = (await req.json()) as {
      status?: string;
      notes?: string;
      assignedTo?: number | null;
      followUpDate?: string | null;
      estimatedValue?: number | null;
      photosReceived?: boolean;
      siteVisitDone?: boolean;
      drawingIssued?: boolean;
    };

    const updates: string[] = [];
    const values: unknown[] = [];

    if (body.status !== undefined) {
      if (!isValidLeadStatus(body.status)) {
        return NextResponse.json({ error: "Invalid lead status" }, { status: 400 });
      }
      values.push(body.status);
      updates.push(`status = $${values.length}`);
    }

    if (body.notes !== undefined) {
      values.push(String(body.notes));
      updates.push(`notes = $${values.length}`);
    }

    if (body.assignedTo !== undefined) {
      const assignedVal =
        body.assignedTo === null ? null : Number(body.assignedTo);
      if (
        assignedVal !== null &&
        (!Number.isInteger(assignedVal) || assignedVal <= 0)
      ) {
        return NextResponse.json(
          { error: "Invalid assignee ID" },
          { status: 400 }
        );
      }
      values.push(assignedVal);
      updates.push(`assigned_to = $${values.length}`);
    }

    if (body.followUpDate !== undefined) {
      const val = body.followUpDate ? body.followUpDate.trim() : null;
      if (val !== null && !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        return NextResponse.json(
          { error: "Invalid follow-up date (expected YYYY-MM-DD)" },
          { status: 400 }
        );
      }
      values.push(val);
      updates.push(`follow_up_date = $${values.length}`);
    }

    if (body.estimatedValue !== undefined) {
      const val =
        body.estimatedValue === null ? null : Math.round(Number(body.estimatedValue));
      if (val !== null && (!Number.isFinite(val) || val < 0)) {
        return NextResponse.json(
          { error: "Invalid estimated value" },
          { status: 400 }
        );
      }
      values.push(val);
      updates.push(`estimated_value = $${values.length}`);
    }

    if (body.photosReceived !== undefined) {
      values.push(Boolean(body.photosReceived));
      updates.push(`photos_received = $${values.length}`);
    }

    if (body.siteVisitDone !== undefined) {
      values.push(Boolean(body.siteVisitDone));
      updates.push(`site_visit_done = $${values.length}`);
    }

    if (body.drawingIssued !== undefined) {
      values.push(Boolean(body.drawingIssued));
      updates.push(`drawing_issued = $${values.length}`);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided to update" },
        { status: 400 }
      );
    }

    updates.push(`updated_at = NOW()`);
    values.push(leadId);

    const pool = getPool();
    const res = await pool.query(
      `UPDATE leads
       SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "update_lead",
      targetType: "lead",
      targetId: leadId,
      details: {
        status: body.status,
        assignedTo: body.assignedTo,
        updatedNotes: body.notes !== undefined,
      },
    });

    return NextResponse.json({ lead: res.rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("leads:delete");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const leadId = Number(id);
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
    }

    const pool = getPool();
    const res = await pool.query(
      `DELETE FROM leads WHERE id = $1 RETURNING id, name, phone`,
      [leadId]
    );

    if (res.rowCount === 0) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "delete_lead",
      targetType: "lead",
      targetId: leadId,
      details: res.rows[0],
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
