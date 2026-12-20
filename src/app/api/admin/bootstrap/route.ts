import { NextResponse } from "next/server";
import { hashPassword, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { DatabaseNotConfiguredError, ensureSchema, getPool, logAuditEvent } from "@/lib/db";

export async function GET() {
  try {
    await ensureSchema();
    const pool = getPool();
    const res = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM admin_users`
    );
    const count = Number(res.rows[0]?.count ?? "0");
    return NextResponse.json({
      dbConfigured: true,
      needsSetup: count === 0,
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({
        dbConfigured: false,
        needsSetup: false,
        message: err.message,
      });
    }
    return NextResponse.json(
      { dbConfigured: false, needsSetup: false, message: "Database connection failed" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureSchema();
    const pool = getPool();

    const countRes = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM admin_users`
    );
    if (Number(countRes.rows[0]?.count ?? "0") > 0) {
      return NextResponse.json(
        { error: "Initial setup has already been completed." },
        { status: 403 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 8 characters) are required." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const insertRes = await pool.query<{
      id: number;
      name: string;
      email: string;
      role: "super_admin";
    }>(
      `INSERT INTO admin_users (name, email, password_hash, role, is_active, last_login_at)
       VALUES ($1, $2, $3, 'super_admin', TRUE, NOW())
       RETURNING id, name, email, role`,
      [name, email, passwordHash]
    );

    const user = insertRes.rows[0];
    await logAuditEvent({
      actorId: user.id,
      actorEmail: user.email,
      action: "bootstrap_super_admin",
      targetType: "admin_user",
      targetId: user.id,
    });

    const token = await signSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("[Bootstrap Error]", err);
    return NextResponse.json(
      { error: "Failed to create initial Super Admin account." },
      { status: 500 }
    );
  }
}
