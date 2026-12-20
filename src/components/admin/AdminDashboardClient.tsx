"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Users,
  BarChart3,
  History,
  LogOut,
  Menu,
  X,
  Search,
  Download,
  RefreshCw,
  Phone,
  MessageSquare,
  ExternalLink,
  Trash2,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Shield,
  Megaphone,
} from "lucide-react";
import { Ga4AnalyticsTab, MetaAdsAnalyticsTab } from "./AnalyticsTabs";
import MobileBottomSheetMenu, { MobileMenuTile } from "./MobileBottomSheetMenu";
import { SessionUser } from "@/lib/auth";
import {
  AdminRole,
  hasPermission,
  LEAD_STATUS_META,
  LEAD_STATUSES,
  LeadStatus,
  ROLE_META,
} from "@/lib/rbac";
import {
  AdminUserRecord,
  AuditLogRecord,
  DayCount,
  LeadRecord,
  LeadsSummary,
  ServiceCount,
} from "./types";

type AdminTab = "overview" | "leads" | "ga4" | "meta" | "users" | "audit";

interface AdminDashboardClientProps {
  initialUser: SessionUser;
}

function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboardClient({
  initialUser,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [summary, setSummary] = useState<LeadsSummary>({
    total: 0,
    new_count: 0,
    contacted_count: 0,
    quoted_count: 0,
    won_count: 0,
    lost_count: 0,
    last_7_days: 0,
    last_30_days: 0,
    due_today_count: 0,
    overdue_count: 0,
    pipeline_value: 0,
    won_value: 0,
  });
  const [byService, setByService] = useState<ServiceCount[]>([]);
  const [byDay, setByDay] = useState<DayCount[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Lead filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [followUpFilter, setFollowUpFilter] = useState<string>("all");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [leadStatusDraft, setLeadStatusDraft] = useState<LeadStatus>("new");
  const [leadAssigneeDraft, setLeadAssigneeDraft] = useState<string>("");
  const [leadNotesDraft, setLeadNotesDraft] = useState<string>("");
  const [leadFollowUpDraft, setLeadFollowUpDraft] = useState<string>("");
  const [leadValueDraft, setLeadValueDraft] = useState<string>("");
  const [leadPhotosDraft, setLeadPhotosDraft] = useState<boolean>(false);
  const [leadVisitDraft, setLeadVisitDraft] = useState<boolean>(false);
  const [leadDrawingDraft, setLeadDrawingDraft] = useState<boolean>(false);
  const [savingLead, setSavingLead] = useState(false);
  const [syncingMeta, setSyncingMeta] = useState(false);

  // Add user form
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<AdminRole>("sales_bd");
  const [creatingUser, setCreatingUser] = useState(false);

  const canEditLeads = hasPermission(initialUser.role, "leads:edit");
  const canDeleteLeads = hasPermission(initialUser.role, "leads:delete");
  const canExportLeads = hasPermission(initialUser.role, "leads:export");
  const canManageUsers = hasPermission(initialUser.role, "users:manage");
  const canViewAudit = hasPermission(initialUser.role, "audit:view");

  const showBanner = (type: "success" | "error", text: string) => {
    setBanner({ type, text });
    setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const fetchLeads = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (serviceFilter !== "all") params.set("service", serviceFilter);
    if (followUpFilter !== "all") params.set("followUp", followUpFilter);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());

    const res = await fetch(`/api/leads/?${params.toString()}`);
    if (res.status === 401) {
      router.push("/admin/login/");
      return;
    }
    if (!res.ok) {
      throw new Error("Failed to load leads");
    }
    const data = (await res.json()) as {
      leads: LeadRecord[];
      summary: LeadsSummary;
      byService: ServiceCount[];
      byDay: DayCount[];
    };
    setLeads(data.leads);
    if (data.summary) setSummary(data.summary);
    setByService(data.byService || []);
    setByDay(data.byDay || []);
  }, [followUpFilter, router, searchQuery, serviceFilter, statusFilter]);

  const fetchUsers = useCallback(async () => {
    const res = await fetch("/api/admin/users/");
    if (!res.ok) return;
    const data = (await res.json()) as { users: AdminUserRecord[] };
    setUsers(data.users || []);
  }, []);

  const fetchAudit = useCallback(async () => {
    if (!canViewAudit) return;
    const res = await fetch("/api/admin/audit/");
    if (!res.ok) return;
    const data = (await res.json()) as { logs: AuditLogRecord[] };
    setAuditLogs(data.logs || []);
  }, [canViewAudit]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([fetchLeads(), fetchUsers(), fetchAudit()]);
    } catch {
      showBanner("error", "Unable to load dashboard data. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [fetchAudit, fetchLeads, fetchUsers]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSyncMetaLeads = async () => {
    if (!canEditLeads || syncingMeta) return;
    setSyncingMeta(true);
    try {
      const res = await fetch("/api/leads/sync-meta/", { method: "POST" });
      const data = (await res.json()) as {
        error?: string;
        formsChecked?: number;
        leadsFetched?: number;
        insertedCount?: number;
      };
      if (!res.ok) {
        showBanner("error", data.error || "Meta lead sync failed.");
        return;
      }
      showBanner(
        "success",
        `Meta sync complete: ${data.insertedCount ?? 0} new lead(s) imported (${data.leadsFetched ?? 0} checked across ${data.formsChecked ?? 0} form(s)).`
      );
      await Promise.all([fetchLeads(), fetchAudit()]);
    } catch {
      showBanner("error", "Network error syncing Meta leads.");
    } finally {
      setSyncingMeta(false);
    }
  };

  const openLeadModal = (lead: LeadRecord) => {
    setSelectedLead(lead);
    setLeadStatusDraft(lead.status);
    setLeadAssigneeDraft(lead.assigned_to ? String(lead.assigned_to) : "");
    setLeadNotesDraft(lead.notes || "");
    setLeadFollowUpDraft(lead.follow_up_date || "");
    setLeadValueDraft(
      lead.estimated_value != null ? String(lead.estimated_value) : ""
    );
    setLeadPhotosDraft(Boolean(lead.photos_received));
    setLeadVisitDraft(Boolean(lead.site_visit_done));
    setLeadDrawingDraft(Boolean(lead.drawing_issued));
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !canEditLeads) return;
    setSavingLead(true);
    try {
      const res = await fetch(`/api/leads/${selectedLead.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: leadStatusDraft,
          assignedTo: leadAssigneeDraft ? Number(leadAssigneeDraft) : null,
          notes: leadNotesDraft,
          followUpDate: leadFollowUpDraft || null,
          estimatedValue: leadValueDraft.trim() ? Number(leadValueDraft) : null,
          photosReceived: leadPhotosDraft,
          siteVisitDone: leadVisitDraft,
          drawingIssued: leadDrawingDraft,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner("error", data.error || "Failed to update lead.");
        setSavingLead(false);
        return;
      }
      setSelectedLead(null);
      showBanner("success", `Lead #${selectedLead.id} updated.`);
      await Promise.all([fetchLeads(), fetchAudit()]);
    } catch {
      showBanner("error", "Network error updating lead.");
    } finally {
      setSavingLead(false);
    }
  };

  const handleDeleteLead = async (id: number) => {
    if (!canDeleteLeads) return;
    if (!window.confirm(`Delete lead #${id}? This action cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/leads/${id}/`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        showBanner("error", data.error || "Failed to delete lead.");
        return;
      }
      setSelectedLead(null);
      showBanner("success", `Lead #${id} deleted.`);
      await Promise.all([fetchLeads(), fetchAudit()]);
    } catch {
      showBanner("error", "Network error deleting lead.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageUsers) return;
    setCreatingUser(true);
    try {
      const res = await fetch("/api/admin/users/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner("error", data.error || "Failed to create user.");
        setCreatingUser(false);
        return;
      }
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserRole("sales_bd");
      showBanner("success", "New team member added.");
      await Promise.all([fetchUsers(), fetchAudit()]);
    } catch {
      showBanner("error", "Network error creating user.");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUpdateUser = async (
    userId: number,
    patch: { role?: AdminRole; isActive?: boolean; password?: string }
  ) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner("error", data.error || "Failed to update user.");
        return;
      }
      showBanner("success", "User permissions updated.");
      await Promise.all([fetchUsers(), fetchAudit()]);
    } catch {
      showBanner("error", "Network error updating user.");
    }
  };

  const handleResetPassword = async (userId: number, email?: string) => {
    const newPassword = window.prompt(
      `Enter new password for ${email || "user"} (min 8 characters):`
    );
    if (!newPassword) return;
    if (newPassword.length < 8) {
      showBanner("error", "Password must be at least 8 characters.");
      return;
    }
    await handleUpdateUser(userId, { password: newPassword });
  };

  const handleDeleteUser = async (userId: number, email?: string) => {
    if (
      !window.confirm(
        `Remove user ${email || userId}? Their account will be permanently deleted.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${userId}/`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner("error", data.error || "Failed to delete user.");
        return;
      }
      showBanner("success", "User removed.");
      await Promise.all([fetchUsers(), fetchAudit()]);
    } catch {
      showBanner("error", "Network error deleting user.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout/", { method: "POST" });
    router.push("/admin/login/");
    router.refresh();
  };

  const exportUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    return `/api/leads/export/?${params.toString()}`;
  }, [searchQuery, statusFilter]);

  const uniqueServices = useMemo(() => {
    const set = new Set(leads.map((l) => l.service).filter(Boolean));
    return Array.from(set);
  }, [leads]);

  const maxDayCount = useMemo(
    () => Math.max(1, ...byDay.map((d) => d.count)),
    [byDay]
  );

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }[] = useMemo(
    () => [
      { id: "overview", label: "Overview", icon: LayoutDashboard, visible: true },
      { id: "leads", label: "Form Leads", icon: Inbox, visible: true },
      { id: "ga4", label: "Google Analytics", icon: BarChart3, visible: true },
      { id: "meta", label: "Meta Ads", icon: Megaphone, visible: true },
      {
        id: "users",
        label: "Users & RBAC",
        icon: Users,
        visible: canManageUsers,
      },
      { id: "audit", label: "Audit Log", icon: History, visible: canViewAudit },
    ],
    [canManageUsers, canViewAudit]
  );

  const winRate =
    summary.total > 0
      ? Math.round((summary.won_count / summary.total) * 100)
      : 0;

  const mobileMenuTiles: MobileMenuTile[] = useMemo(
    () =>
      navItems
        .filter((item) => item.visible)
        .map((item) => ({
          id: item.id,
          label: item.label,
          icon: item.icon,
          badge: item.id === "leads" ? summary.new_count : undefined,
          active: activeTab === item.id,
          onSelect: () => setActiveTab(item.id),
        })),
    [activeTab, navItems, summary.new_count]
  );

  return (
    <div className="min-h-screen bg-navy-950 text-white flex flex-col lg:flex-row overflow-x-hidden">
      {/* Mobile top bar */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10 bg-navy-900/95 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-black tracking-tight text-lg text-white">
            CINORS
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 shrink-0">
            Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="w-11 h-11 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 border-r border-white/10 bg-navy-900/60 p-4 sticky top-0 h-screen z-20">
        <div>
          <div className="hidden lg:flex items-center justify-between px-2 py-3 mb-5 border-b border-white/10">
            <div>
              <span className="font-black tracking-tight text-xl text-white">
                CINORS
              </span>
              <p className="text-[11px] text-white/45">Lead &amp; Admin Portal</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
              v1
            </span>
          </div>

          <nav className="space-y-1">
            {navItems
              .filter((item) => item.visible)
              .map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.id === "leads" && summary.new_count > 0 && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-orange-500/20 text-orange-300"
                        }`}
                      >
                        {summary.new_count}
                      </span>
                    )}
                  </button>
                );
              })}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-white/10 space-y-3">
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3">
            <p className="text-xs font-bold text-white truncate">
              {initialUser.name}
            </p>
            <p className="text-[11px] text-white/45 truncate mb-2">
              {initialUser.email}
            </p>
            <span
              className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                ROLE_META[initialUser.role].badgeClass
              }`}
            >
              {ROLE_META[initialUser.role].label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 text-center text-xs font-semibold text-white/65 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-2 transition-all"
            >
              View Site
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 pb-28 sm:p-6 sm:pb-28 lg:p-8 lg:pb-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-white/50 mt-0.5">
              CINORS Engineering &amp; Roofing — Live Lead Pipeline &amp; Team Control
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-3.5 py-2 rounded-xl lg:rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 transition-all cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            {canExportLeads && (
              <a
                href={exportUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-3.5 py-2 rounded-xl lg:rounded-lg bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white transition-all shadow-lg shadow-orange-500/20"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </a>
            )}
          </div>
        </div>

        {/* Status Banner */}
        {banner && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-medium ${
              banner.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                : "bg-rose-500/10 border-rose-500/30 text-rose-200"
            }`}
          >
            {banner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {[
                { label: "Total Leads", value: summary.total, accent: "text-white" },
                { label: "New / Unread", value: summary.new_count, accent: "text-orange-400" },
                { label: "Due / Overdue", value: `${summary.due_today_count} / ${summary.overdue_count}`, accent: summary.overdue_count > 0 ? "text-rose-400" : "text-sky-400" },
                { label: "Quoted", value: summary.quoted_count, accent: "text-violet-400" },
                {
                  label: "Pipeline (₹)",
                  value: `₹${Number(summary.pipeline_value || 0).toLocaleString("en-IN")}`,
                  accent: "text-amber-400",
                },
                {
                  label: `Won (${winRate}%)`,
                  value: `₹${Number(summary.won_value || 0).toLocaleString("en-IN")}`,
                  accent: "text-emerald-400",
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 sm:p-4 min-w-0"
                >
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white/45 truncate">
                    {card.label}
                  </p>
                  <p className={`text-lg sm:text-2xl font-black mt-1 break-words tabular-nums ${card.accent}`}>
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            {(summary.overdue_count > 0 || summary.due_today_count > 0) && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 text-xs">
                <span className="text-amber-200 font-medium">
                  Follow-up reminder:{" "}
                  <strong>{summary.due_today_count}</strong> due today,{" "}
                  <strong className="text-rose-300">{summary.overdue_count}</strong> overdue.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFollowUpFilter(summary.overdue_count > 0 ? "overdue" : "due_today");
                    setActiveTab("leads");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-navy-950 font-bold cursor-pointer"
                >
                  View Follow-Ups
                </button>
              </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
              {/* 14-day Lead Trend */}
              <div className="lg:col-span-2 bg-white/[0.03] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      14-Day Lead Volume
                    </h2>
                    <p className="text-xs text-white/45">
                      Daily enquiries captured across all website forms
                    </p>
                  </div>
                  <span className="text-xs text-white/50">
                    30d total: <strong className="text-white">{summary.last_30_days}</strong>
                  </span>
                </div>

                {byDay.length === 0 ? (
                  <div className="h-40 flex items-center justify-center text-xs text-white/40">
                    No form submissions recorded yet.
                  </div>
                ) : (
                  <div className="h-44 flex items-end gap-2 pt-4">
                    {byDay.map((d) => {
                      const heightPct = Math.max(
                        10,
                        Math.round((d.count / maxDayCount) * 100)
                      );
                      return (
                        <div
                          key={d.day}
                          className="flex-1 flex flex-col items-center gap-1.5 min-w-0"
                        >
                          <span className="text-[10px] font-bold text-white/75">
                            {d.count}
                          </span>
                          <div className="w-full bg-white/5 rounded-t-md h-28 flex items-end overflow-hidden">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full bg-gradient-to-t from-orange-600 to-orange-400 rounded-t-md"
                            />
                          </div>
                          <span className="text-[9px] text-white/40 truncate w-full text-center">
                            {d.day.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pipeline & Top Services */}
              <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-white mb-3">
                    Pipeline Breakdown
                  </h2>
                  <div className="space-y-2.5 text-xs">
                    {(
                      [
                        ["new", summary.new_count],
                        ["contacted", summary.contacted_count],
                        ["quoted", summary.quoted_count],
                        ["won", summary.won_count],
                        ["lost", summary.lost_count],
                      ] as const
                    ).map(([statusKey, count]) => (
                      <div
                        key={statusKey}
                        className="flex items-center justify-between"
                      >
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${LEAD_STATUS_META[statusKey].badgeClass}`}
                        >
                          {LEAD_STATUS_META[statusKey].label}
                        </span>
                        <span className="font-bold text-white">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <h2 className="text-sm font-bold text-white mb-3">
                    Top Requested Services
                  </h2>
                  {byService.length === 0 ? (
                    <p className="text-xs text-white/40">No service data yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {byService.slice(0, 5).map((item) => (
                        <div
                          key={item.service}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-white/75 truncate">
                            {item.service}
                          </span>
                          <span className="font-bold text-orange-400 shrink-0">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FORM MANAGEMENT */}
        {activeTab === "leads" && (
          <div className="space-y-4">
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row gap-3">
              <div className="relative sm:col-span-2 lg:flex-1">
                <Search className="w-4 h-4 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name, phone, city, email, or service..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-[44px] lg:min-h-0 bg-white/5 border border-white/10 focus:border-orange-500 rounded-xl pl-10 pr-3.5 py-2 text-sm text-white placeholder-white/30 outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[44px] lg:min-h-0 bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold text-white outline-none"
              >
                <option value="all">All Statuses</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {LEAD_STATUS_META[s].label}
                  </option>
                ))}
              </select>

              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="min-h-[44px] lg:min-h-0 bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold text-white outline-none lg:max-w-xs"
              >
                <option value="all">All Services</option>
                {uniqueServices.map((svc) => (
                  <option key={svc} value={svc}>
                    {svc}
                  </option>
                ))}
              </select>

              <select
                value={followUpFilter}
                onChange={(e) => setFollowUpFilter(e.target.value)}
                className="min-h-[44px] lg:min-h-0 bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-semibold text-white outline-none"
              >
                <option value="all">All Follow-Ups</option>
                <option value="due_today">Due Today</option>
                <option value="overdue">Overdue</option>
                <option value="scheduled">Scheduled</option>
              </select>

              {canEditLeads && (
                <button
                  type="button"
                  onClick={handleSyncMetaLeads}
                  disabled={syncingMeta}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-0 px-3.5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-xs font-bold text-sky-300 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {syncingMeta ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Megaphone className="w-3.5 h-3.5" />
                  )}
                  Sync Meta Leads
                </button>
              )}
            </div>

            {/* Mobile Leads Card List */}
            <div className="md:hidden space-y-3">
              {leads.length === 0 ? (
                <div className="bg-white/[0.03] border border-white/10 rounded-2xl py-10 px-4 text-center text-xs text-white/45">
                  {loading ? "Loading leads..." : "No matching leads found."}
                </div>
              ) : (
                leads.map((lead) => {
                  const todayIso = new Date().toISOString().slice(0, 10);
                  const isClosed =
                    lead.status === "won" || lead.status === "lost";
                  const isOverdue =
                    Boolean(lead.follow_up_date) &&
                    !isClosed &&
                    lead.follow_up_date! < todayIso;
                  const isDueToday =
                    Boolean(lead.follow_up_date) &&
                    !isClosed &&
                    lead.follow_up_date === todayIso;
                  return (
                    <div
                      key={lead.id}
                      onClick={() => openLeadModal(lead)}
                      className="bg-white/[0.03] active:bg-white/[0.06] border border-white/10 rounded-2xl p-4 space-y-3 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-bold text-sm text-white truncate">
                              {lead.name}
                            </p>
                            {lead.duplicate_count > 1 && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[9px] font-bold text-amber-300">
                                {lead.duplicate_count}x
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-orange-400 font-semibold mt-0.5">
                            {lead.phone} &bull;{" "}
                            <span className="text-white/65 font-normal">
                              {lead.location}
                            </span>
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase ${
                            LEAD_STATUS_META[lead.status]?.badgeClass ||
                            LEAD_STATUS_META.new.badgeClass
                          }`}
                        >
                          {LEAD_STATUS_META[lead.status]?.label || lead.status}
                        </span>
                      </div>

                      <div className="text-xs text-white/75 space-y-1">
                        <p className="truncate font-medium">{lead.service}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/50">
                          <span>{lead.source_form}</span>
                          {lead.follow_up_date && (
                            <span
                              className={
                                isOverdue
                                  ? "text-rose-400 font-semibold"
                                  : isDueToday
                                  ? "text-amber-300 font-semibold"
                                  : "text-white/70"
                              }
                            >
                              Follow-up: {lead.follow_up_date}
                            </span>
                          )}
                          {lead.estimated_value != null && (
                            <span className="text-emerald-400 font-bold">
                              ₹{lead.estimated_value.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-white/50">
                        <span>{lead.assigned_to_name || "Unassigned"}</span>
                        <span>{formatDateTime(lead.created_at)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Leads Table */}
            <div className="hidden md:block bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-wider text-white/45 bg-white/[0.02]">
                      <th className="py-3.5 px-4">Lead</th>
                      <th className="py-3.5 px-4">Location &amp; Span</th>
                      <th className="py-3.5 px-4">Service</th>
                      <th className="py-3.5 px-4">Source</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Follow-Up / Value</th>
                      <th className="py-3.5 px-4">Assigned</th>
                      <th className="py-3.5 px-4">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-10 text-center text-white/45"
                        >
                          {loading
                            ? "Loading leads..."
                            : "No matching leads found."}
                        </td>
                      </tr>
                    ) : (
                      leads.map((lead) => {
                        const todayIso = new Date().toISOString().slice(0, 10);
                        const isClosed =
                          lead.status === "won" || lead.status === "lost";
                        const isOverdue =
                          Boolean(lead.follow_up_date) &&
                          !isClosed &&
                          lead.follow_up_date! < todayIso;
                        const isDueToday =
                          Boolean(lead.follow_up_date) &&
                          !isClosed &&
                          lead.follow_up_date === todayIso;
                        return (
                          <tr
                            key={lead.id}
                            onClick={() => openLeadModal(lead)}
                            className="hover:bg-white/[0.04] transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <p className="font-bold text-white">{lead.name}</p>
                                {lead.duplicate_count > 1 && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[9px] font-bold text-amber-300">
                                    {lead.duplicate_count}x
                                  </span>
                                )}
                              </div>
                              <p className="text-orange-400 font-medium">
                                {lead.phone}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-white/85">{lead.location}</p>
                              <p className="text-white/40">
                                {lead.dimensions || "—"}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 max-w-[220px]">
                              <p className="text-white/85 truncate">
                                {lead.service}
                              </p>
                              <p className="text-white/40 truncate">
                                {lead.stage}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-white/75">{lead.source_form}</p>
                              {lead.utm_source && (
                                <p className="text-[10px] text-sky-400">
                                  utm: {lead.utm_source}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                                  LEAD_STATUS_META[lead.status]?.badgeClass ||
                                  LEAD_STATUS_META.new.badgeClass
                                }`}
                              >
                                {LEAD_STATUS_META[lead.status]?.label ||
                                  lead.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {lead.follow_up_date ? (
                                <p
                                  className={`font-semibold ${
                                    isOverdue
                                      ? "text-rose-400"
                                      : isDueToday
                                      ? "text-amber-300"
                                      : "text-white/75"
                                  }`}
                                >
                                  {lead.follow_up_date}
                                  {isOverdue
                                    ? " (Overdue)"
                                    : isDueToday
                                    ? " (Today)"
                                    : ""}
                                </p>
                              ) : (
                                <p className="text-white/35">No follow-up</p>
                              )}
                              {lead.estimated_value != null && (
                                <p className="text-[10px] text-emerald-400 font-bold">
                                  ₹{lead.estimated_value.toLocaleString("en-IN")}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-white/70">
                              {lead.assigned_to_name || "Unassigned"}
                            </td>
                            <td className="py-3.5 px-4 text-white/50 whitespace-nowrap">
                              {formatDateTime(lead.created_at)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: USERS & RBAC */}
        {activeTab === "users" && canManageUsers && (
          <div className="space-y-6">
            {/* Role Permissions Summary */}
            <div className="grid md:grid-cols-3 gap-4">
              {(Object.keys(ROLE_META) as AdminRole[]).map((roleKey) => (
                <div
                  key={roleKey}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-4"
                >
                  <span
                    className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mb-2 ${ROLE_META[roleKey].badgeClass}`}
                  >
                    {ROLE_META[roleKey].label}
                  </span>
                  <p className="text-xs text-white/65 leading-relaxed">
                    {ROLE_META[roleKey].description}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Add User Form */}
              <form
                onSubmit={handleCreateUser}
                className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-4 h-fit"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-orange-400" />
                  <h2 className="text-sm font-bold text-white">
                    Add Team Member
                  </h2>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="e.g. Karthik R"
                    className="w-full bg-white/5 border border-white/10 focus:border-orange-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="karthik@cinors.in"
                    className="w-full bg-white/5 border border-white/10 focus:border-orange-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 focus:border-orange-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Role
                  </label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as AdminRole)}
                    className="w-full bg-navy-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="sales_bd">Sales / BD</option>
                    <option value="viewer">Viewer</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={creatingUser}
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer disabled:opacity-60"
                >
                  {creatingUser ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  Create User
                </button>
              </form>

              {/* Users List */}
              <div className="lg:col-span-2 bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-wider text-white/45 bg-white/[0.02]">
                        <th className="py-3.5 px-4">User</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Last Login</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => {
                        const isSelf = u.id === initialUser.id;
                        return (
                          <tr key={u.id}>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-white">
                                {u.name}{" "}
                                {isSelf && (
                                  <span className="text-[10px] text-orange-400">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="text-white/45">{u.email}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={u.role}
                                disabled={isSelf}
                                onChange={(e) =>
                                  handleUpdateUser(u.id, {
                                    role: e.target.value as AdminRole,
                                  })
                                }
                                className="bg-navy-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none disabled:opacity-50"
                              >
                                <option value="super_admin">Super Admin</option>
                                <option value="sales_bd">Sales / BD</option>
                                <option value="viewer">Viewer</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                disabled={isSelf}
                                onClick={() =>
                                  handleUpdateUser(u.id, {
                                    isActive: !u.is_active,
                                  })
                                }
                                className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase cursor-pointer disabled:opacity-50 ${
                                  u.is_active
                                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                    : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                                }`}
                              >
                                {u.is_active ? "Active" : "Disabled"}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-white/50">
                              {formatDateTime(u.last_login_at)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() =>
                                    handleResetPassword(u.id, u.email)
                                  }
                                  title="Reset password"
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                </button>
                                {!isSelf && (
                                  <button
                                    onClick={() =>
                                      handleDeleteUser(u.id, u.email)
                                    }
                                    title="Delete user"
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GOOGLE ANALYTICS (GA4) */}
        {activeTab === "ga4" && <Ga4AnalyticsTab />}

        {/* TAB 5: META ADS */}
        {activeTab === "meta" && <MetaAdsAnalyticsTab />}

        {/* TAB 5: AUDIT LOG */}
        {activeTab === "audit" && canViewAudit && (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-wider text-white/45 bg-white/[0.02]">
                    <th className="py-3.5 px-4">Timestamp</th>
                    <th className="py-3.5 px-4">Actor</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Target</th>
                    <th className="py-3.5 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 text-center text-white/45"
                      >
                        No audit events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 px-4 text-white/50 whitespace-nowrap">
                          {formatDateTime(log.created_at)}
                        </td>
                        <td className="py-3 px-4 text-white/85">
                          {log.actor_email || "System"}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-orange-300">
                            <Shield className="w-3 h-3" />
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-white/70">
                          {log.target_type}
                          {log.target_id ? ` #${log.target_id}` : ""}
                        </td>
                        <td className="py-3 px-4 text-white/45 font-mono text-[11px] max-w-xs truncate">
                          {log.details ? JSON.stringify(log.details) : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Thumb-Friendly Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.5rem)",
        }}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-navy-900/95 backdrop-blur-lg border-t border-white/15 px-3 pt-2"
      >
        <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto">
          {[
            { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
            { id: "leads" as const, label: "Leads", icon: Inbox, badge: summary.new_count },
            { id: "meta" as const, label: "Meta Ads", icon: Megaphone },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-all active:scale-95 cursor-pointer ${
                  isActive
                    ? "bg-orange-500/15 text-orange-400"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-orange-500 text-white text-[9px] font-black flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold text-white/80 hover:text-white bg-white/[0.04] active:scale-95 transition-all cursor-pointer"
          >
            <Menu className="w-4 h-4 text-orange-400" />
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {/* CRED-Inspired Bottom-Sheet Menu (Mobile Only, No Logout) */}
      <MobileBottomSheetMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        tiles={mobileMenuTiles}
        userName={initialUser.name}
        userRoleLabel={ROLE_META[initialUser.role].label}
      />

      {/* LEAD DETAIL MODAL */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm">
          <div
            style={{
              paddingBottom: "env(safe-area-inset-bottom, 0px)",
            }}
            className="w-full sm:max-w-lg bg-navy-900 border-t sm:border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                  Lead #{selectedLead.id}
                </span>
                <h3 className="text-lg font-black text-white">
                  {selectedLead.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveLead}
              className="p-6 space-y-4 overflow-y-auto text-xs"
            >
              {selectedLead.duplicate_count > 1 && (
                <div className="flex items-center justify-between gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-amber-200">
                  <span>
                    Duplicate phone: <strong>{selectedLead.duplicate_count}</strong> enquiries share this number.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const digits = selectedLead.phone.replace(/\D/g, "").slice(-10);
                      setSearchQuery(digits || selectedLead.phone);
                      setSelectedLead(null);
                      setActiveTab("leads");
                    }}
                    className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold cursor-pointer"
                  >
                    Filter All
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold"
                >
                  <Phone className="w-3.5 h-3.5 text-orange-400" />
                  {selectedLead.phone}
                </a>
                <a
                  href={`https://wa.me/91${selectedLead.phone.replace(/\D/g, "").slice(-10)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                {selectedLead.source_page_url && (
                  <a
                    href={selectedLead.source_page_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/75"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Source Page
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 bg-white/[0.03] border border-white/10 rounded-xl p-3.5">
                <div>
                  <p className="text-white/45">Location</p>
                  <p className="font-semibold text-white">
                    {selectedLead.location}
                  </p>
                </div>
                <div>
                  <p className="text-white/45">Dimensions / Span</p>
                  <p className="font-semibold text-white">
                    {selectedLead.dimensions || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-white/45">Service</p>
                  <p className="font-semibold text-white">
                    {selectedLead.service}
                  </p>
                </div>
                <div>
                  <p className="text-white/45">Project Stage</p>
                  <p className="font-semibold text-white">
                    {selectedLead.stage}
                  </p>
                </div>
                <div>
                  <p className="text-white/45">Email</p>
                  <p className="font-semibold text-white">
                    {selectedLead.email || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-white/45">Attribution</p>
                  <p className="font-semibold text-white">
                    {selectedLead.utm_source
                      ? `${selectedLead.utm_source}${
                          selectedLead.utm_campaign
                            ? ` / ${selectedLead.utm_campaign}`
                            : ""
                        }`
                      : selectedLead.source_form}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Pipeline Status
                  </label>
                  <select
                    value={leadStatusDraft}
                    disabled={!canEditLeads}
                    onChange={(e) =>
                      setLeadStatusDraft(e.target.value as LeadStatus)
                    }
                    className="w-full bg-navy-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none disabled:opacity-60"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {LEAD_STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Assigned To
                  </label>
                  <select
                    value={leadAssigneeDraft}
                    disabled={!canEditLeads}
                    onChange={(e) => setLeadAssigneeDraft(e.target.value)}
                    className="w-full bg-navy-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none disabled:opacity-60"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({ROLE_META[u.role]?.label || u.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    disabled={!canEditLeads}
                    value={leadFollowUpDraft}
                    onChange={(e) => setLeadFollowUpDraft(e.target.value)}
                    className="w-full bg-navy-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                    Estimated Value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!canEditLeads}
                    value={leadValueDraft}
                    onChange={(e) => setLeadValueDraft(e.target.value)}
                    placeholder="e.g. 150000"
                    className="w-full bg-navy-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/25 outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3">
                <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-2">
                  Engineering &amp; Site Checklist
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-2">
                  {[
                    {
                      label: "Photos Received",
                      checked: leadPhotosDraft,
                      onChange: setLeadPhotosDraft,
                    },
                    {
                      label: "Site Visit Done",
                      checked: leadVisitDraft,
                      onChange: setLeadVisitDraft,
                    },
                    {
                      label: "Drawing Issued",
                      checked: leadDrawingDraft,
                      onChange: setLeadDrawingDraft,
                    },
                  ].map((item) => (
                    <label
                      key={item.label}
                      className="flex items-center gap-2 text-[11px] text-white/85 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={!canEditLeads}
                        checked={item.checked}
                        onChange={(e) => item.onChange(e.target.checked)}
                        className="rounded border-white/20 bg-navy-950 text-orange-500"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">
                  Internal Notes / Follow-up Summary
                </label>
                <textarea
                  rows={3}
                  disabled={!canEditLeads}
                  value={leadNotesDraft}
                  onChange={(e) => setLeadNotesDraft(e.target.value)}
                  placeholder="Call outcome, site visit date, quoted amount..."
                  className="w-full bg-white/5 border border-white/10 focus:border-orange-500 rounded-lg p-3 text-xs text-white placeholder-white/30 outline-none disabled:opacity-60"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {canDeleteLeads ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteLead(selectedLead.id)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl sm:rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl sm:rounded-lg bg-white/5 hover:bg-white/10 text-white/75 font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  {canEditLeads && (
                    <button
                      type="submit"
                      disabled={savingLead}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl sm:rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold cursor-pointer disabled:opacity-60"
                    >
                      {savingLead && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      Save Changes
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
