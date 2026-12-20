import type { AdminRole, LeadStatus } from "@/lib/rbac";

export interface AdminUserRecord {
  id: number;
  name: string;
  email?: string;
  role: AdminRole;
  is_active?: boolean;
  last_login_at?: string | null;
  created_at?: string;
}

export interface LeadRecord {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  location: string;
  dimensions: string | null;
  service: string;
  stage: string;
  source_form: string;
  source_page_url: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  status: LeadStatus;
  assigned_to: number | null;
  assigned_to_name: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface LeadsSummary {
  total: number;
  new_count: number;
  contacted_count: number;
  quoted_count: number;
  won_count: number;
  lost_count: number;
  last_7_days: number;
  last_30_days: number;
}

export interface ServiceCount {
  service: string;
  count: number;
}

export interface DayCount {
  day: string;
  count: number;
}

export interface AuditLogRecord {
  id: number;
  actor_email: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}
