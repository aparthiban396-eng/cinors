import { Pool } from "pg";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "DATABASE_URL is not configured. Add your Neon Postgres connection string to .env.local or Vercel environment variables."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

declare global {
  var __cinorsPgPool: Pool | undefined;
  var __cinorsSchemaReady: Promise<void> | undefined;
}

export function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new DatabaseNotConfiguredError();
  }

  if (!global.__cinorsPgPool) {
    global.__cinorsPgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
    });
  }

  return global.__cinorsPgPool;
}

export async function ensureSchema(): Promise<void> {
  const pool = getPool();

  if (!global.__cinorsSchemaReady) {
    global.__cinorsSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'viewer',
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          last_login_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS leads (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          location TEXT NOT NULL,
          dimensions TEXT,
          service TEXT NOT NULL,
          stage TEXT NOT NULL,
          source_form TEXT NOT NULL DEFAULT 'website',
          source_page_url TEXT,
          utm_source TEXT,
          utm_medium TEXT,
          utm_campaign TEXT,
          external_id TEXT UNIQUE,
          phone_normalized TEXT,
          follow_up_date DATE,
          estimated_value INTEGER,
          photos_received BOOLEAN NOT NULL DEFAULT FALSE,
          site_visit_done BOOLEAN NOT NULL DEFAULT FALSE,
          drawing_issued BOOLEAN NOT NULL DEFAULT FALSE,
          status TEXT NOT NULL DEFAULT 'new',
          assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE leads ADD COLUMN IF NOT EXISTS external_id TEXT UNIQUE;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS phone_normalized TEXT;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS follow_up_date DATE;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS estimated_value INTEGER;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS photos_received BOOLEAN NOT NULL DEFAULT FALSE;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS site_visit_done BOOLEAN NOT NULL DEFAULT FALSE;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS drawing_issued BOOLEAN NOT NULL DEFAULT FALSE;

        CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);
        CREATE INDEX IF NOT EXISTS idx_leads_phone_normalized ON leads (phone_normalized);
        CREATE INDEX IF NOT EXISTS idx_leads_follow_up_date ON leads (follow_up_date);

        CREATE TABLE IF NOT EXISTS audit_logs (
          id SERIAL PRIMARY KEY,
          actor_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
          actor_email TEXT,
          action TEXT NOT NULL,
          target_type TEXT NOT NULL,
          target_id TEXT,
          details JSONB,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at DESC);

        CREATE TABLE IF NOT EXISTS quotes (
          id SERIAL PRIMARY KEY,
          quote_no TEXT NOT NULL,
          quote_date DATE NOT NULL,
          client_name TEXT NOT NULL DEFAULT '',
          client_phone TEXT NOT NULL DEFAULT '',
          client_email TEXT NOT NULL DEFAULT '',
          client_site TEXT NOT NULL DEFAULT '',
          subject TEXT NOT NULL DEFAULT '',
          project_title TEXT NOT NULL DEFAULT '',
          total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
          gst_percent NUMERIC(5, 2) NOT NULL DEFAULT 18,
          data JSONB NOT NULL,
          created_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes (created_at DESC);
      `);
    })().catch((err) => {
      global.__cinorsSchemaReady = undefined;
      throw err;
    });
  }

  return global.__cinorsSchemaReady;
}

export async function logAuditEvent(params: {
  actorId?: number | null;
  actorEmail?: string | null;
  action: string;
  targetType: string;
  targetId?: string | number | null;
  details?: Record<string, unknown>;
}): Promise<void> {
  try {
    const pool = getPool();
    await pool.query(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target_type, target_id, details)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        params.actorId ?? null,
        params.actorEmail ?? null,
        params.action,
        params.targetType,
        params.targetId != null ? String(params.targetId) : null,
        params.details ? JSON.stringify(params.details) : null,
      ]
    );
  } catch {
    // Audit logging must never break primary mutations.
  }
}
