import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { isValidRole } from "@/lib/rbac";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const targetId = Number(id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = (await req.json()) as {
      name?: string;
      role?: string;
      isActive?: boolean;
      password?: string;
    };

    if (targetId === auth.user.id) {
      if (body.role && body.role !== "super_admin") {
        return NextResponse.json(
          { error: "You cannot demote your own Super Admin role." },
          { status: 400 }
        );
      }
      if (body.isActive === false) {
        return NextResponse.json(
          { error: "You cannot deactivate your own account." },
          { status: 400 }
        );
      }
    }

    const updates: string[] = [];
    const values: unknown[] = [];

    if (body.name !== undefined) {
      const name = body.name.trim();
      if (!name) {
        return NextResponse.json(
          { error: "Name cannot be empty" },
          { status: 400 }
        );
      }
      values.push(name);
      updates.push(`name = $${values.length}`);
    }

    if (body.role !== undefined) {
      if (!isValidRole(body.role)) {
        return NextResponse.json({ error: "Invalid role" }, { status: 400 });
      }
      values.push(body.role);
      updates.push(`role = $${values.length}`);
    }

    if (body.isActive !== undefined) {
      values.push(Boolean(body.isActive));
      updates.push(`is_active = $${values.length}`);
    }

    if (body.password !== undefined && body.password !== "") {
      if (body.password.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters." },
          { status: 400 }
        );
      }
      const passwordHash = await hashPassword(body.password);
      values.push(passwordHash);
      updates.push(`password_hash = $${values.length}`);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided to update" },
        { status: 400 }
      );
    }

    values.push(targetId);
    const pool = getPool();
    const res = await pool.query(
      `UPDATE admin_users
       SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, name, email, role, is_active, last_login_at, created_at`,
      values
    );

    if (res.rowCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "update_user",
      targetType: "admin_user",
      targetId,
      details: {
        role: body.role,
        isActive: body.isActive,
        passwordReset: Boolean(body.password),
      },
    });

    return NextResponse.json({ user: res.rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiPermission("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const targetId = Number(id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    if (targetId === auth.user.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    const pool = getPool();
    const res = await pool.query(
      `DELETE FROM admin_users WHERE id = $1 RETURNING id, email`,
      [targetId]
    );
    if (res.rowCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "delete_user",
      targetType: "admin_user",
      targetId,
      details: res.rows[0],
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
