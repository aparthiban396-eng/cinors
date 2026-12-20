import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { handleApiError, requireApiPermission } from "@/lib/api-auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { isValidRole } from "@/lib/rbac";

export async function GET() {
  const auth = await requireApiPermission("leads:view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const pool = getPool();

    if (auth.user.role === "super_admin") {
      const res = await pool.query(
        `SELECT id, name, email, role, is_active, last_login_at, created_at
         FROM admin_users
         ORDER BY created_at ASC`
      );
      return NextResponse.json({ users: res.rows });
    }

    // Sales / Viewer only get active staff names for lead assignment dropdowns
    const res = await pool.query(
      `SELECT id, name, role
       FROM admin_users
       WHERE is_active = TRUE
       ORDER BY name ASC`
    );
    return NextResponse.json({ users: res.rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  const auth = await requireApiPermission("users:manage");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    await ensureSchema();
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";
    const role = body.role || "viewer";

    if (!name || !email || password.length < 8 || !isValidRole(role)) {
      return NextResponse.json(
        {
          error:
            "Valid name, email, role, and password (min 8 characters) are required.",
        },
        { status: 400 }
      );
    }

    const pool = getPool();
    const existing = await pool.query(
      `SELECT id FROM admin_users WHERE email = $1 LIMIT 1`,
      [email]
    );
    if (existing.rowCount && existing.rowCount > 0) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const res = await pool.query(
      `INSERT INTO admin_users (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id, name, email, role, is_active, last_login_at, created_at`,
      [name, email, passwordHash, role]
    );

    const created = res.rows[0];
    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "create_user",
      targetType: "admin_user",
      targetId: created.id,
      details: { email: created.email, role: created.role },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
