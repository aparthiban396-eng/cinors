export type AdminRole = "super_admin" | "sales_bd" | "viewer";

export type Permission =
  | "leads:view"
  | "leads:edit"
  | "leads:delete"
  | "leads:export"
  | "quotes:view"
  | "quotes:edit"
  | "quotes:delete"
  | "analytics:view"
  | "users:manage"
  | "audit:view";

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [
    "leads:view",
    "leads:edit",
    "leads:delete",
    "leads:export",
    "quotes:view",
    "quotes:edit",
    "quotes:delete",
    "analytics:view",
    "users:manage",
    "audit:view",
  ],
  sales_bd: [
    "leads:view",
    "leads:edit",
    "leads:export",
    "quotes:view",
    "quotes:edit",
    "analytics:view",
  ],
  viewer: ["leads:view", "quotes:view", "analytics:view"],
};

export const ROLE_META: Record<
  AdminRole,
  { label: string; description: string; badgeClass: string }
> = {
  super_admin: {
    label: "Super Admin",
    description: "Full access to leads, analytics, users, and audit logs",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  sales_bd: {
    label: "Sales / BD",
    description: "View, update, add notes, and export website leads",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  viewer: {
    label: "Viewer",
    description: "Read-only access to dashboard metrics and lead list",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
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
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  quoted: {
    label: "Quoted",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
  },
  won: {
    label: "Won",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  lost: {
    label: "Lost",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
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
