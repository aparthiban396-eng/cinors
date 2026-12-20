import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ensureSchema, getPool } from "./db";
import { AdminRole, isValidRole } from "./rbac";

export const SESSION_COOKIE_NAME = "cinors_admin_session";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
}

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET is missing or too short. Set AUTH_SECRET (min 16 chars) in .env.local or Vercel environment variables."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    const id = Number(payload.sub);
    const email = typeof payload.email === "string" ? payload.email : "";
    const name = typeof payload.name === "string" ? payload.name : "";
    const role = typeof payload.role === "string" ? payload.role : "";

    if (!Number.isInteger(id) || id <= 0 || !email || !isValidRole(role)) {
      return null;
    }

    return { id, name, email, role };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  try {
    await ensureSchema();
    const pool = getPool();
    const result = await pool.query<{
      id: number;
      name: string;
      email: string;
      role: string;
      is_active: boolean;
    }>(
      `SELECT id, name, email, role, is_active FROM admin_users WHERE id = $1 LIMIT 1`,
      [decoded.id]
    );

    const row = result.rows[0];
    if (!row || !row.is_active || !isValidRole(row.role)) {
      return null;
    }

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
    };
  } catch {
    return null;
  }
}
