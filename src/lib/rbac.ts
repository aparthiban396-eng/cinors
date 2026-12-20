export type AdminRole = "super_admin" | "sales_bd" | "viewer";

export type Permission =
  | "leads:view"
  | "leads:edit"
  | "leads:delete"
  | "leads:export"
  | "analytics:view"
  | "users:manage"
  | "audit:view";

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [
    "leads:view",
    "leads:edit",
    "leads:delete",
    "leads:export",
    "analytics:view",
    "users:manage",
    "audit:view",
  ],
  sales_bd: ["leads:view", "leads:edit", "leads:export", "analytics:view"],
  viewer: ["leads:view", "analytics:view"],
};

export const ROLE_META: Record<
  AdminRole,
  { label: string; description: string; badgeClass: string }
> = {
  super_admin: {
    label: "Super Admin",
    description: "Full access to leads, analytics, users, and audit logs",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  },
  sales_bd: {
    label: "Sales / BD",
    description: "View, update, add notes, and export website leads",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  viewer: {
    label: "Viewer",
    description: "Read-only access to dashboard metrics and lead list",
    badgeClass: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  },
};

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "quoted",
  "won",
  "lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  quoted: {
    label: "Quoted",
    badgeClass: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  },
  won: {
    label: "Won",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  lost: {
    label: "Lost",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
};

export function isValidRole(value: string): value is AdminRole {
  return value === "super_admin" || value === "sales_bd" || value === "viewer";
}

export function isValidLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
