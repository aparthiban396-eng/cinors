import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { ensureSchema, getPool, logAuditEvent } from "@/lib/db";
import { handleApiError } from "@/lib/api-auth";
import { isValidRole } from "@/lib/rbac";

export async function POST(req: Request) {
  try {
    await ensureSchema();
    const body = (await req.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const pool = getPool();
    const res = await pool.query<{
      id: number;
      name: string;
      email: string;
      password_hash: string;
      role: string;
      is_active: boolean;
    }>(
      `SELECT id, name, email, password_hash, role, is_active
       FROM admin_users
       WHERE email = $1
       LIMIT 1`,
      [email]
    );

    const row = res.rows[0];
    if (!row) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!row.is_active) {
      return NextResponse.json(
        { error: "This account has been deactivated. Contact a Super Admin." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, row.password_hash);
    if (!valid || !isValidRole(row.role)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await pool.query(
      `UPDATE admin_users SET last_login_at = NOW() WHERE id = $1`,
      [row.id]
    );

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
    };

    await logAuditEvent({
      actorId: user.id,
      actorEmail: user.email,
      action: "login",
      targetType: "session",
      targetId: user.id,
    });

    const token = await signSessionToken(user);
    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
