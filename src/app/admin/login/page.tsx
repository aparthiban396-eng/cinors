"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  Loader2,
  AlertCircle,
  Database,
  ArrowLeft,
} from "lucide-react";

interface BootstrapState {
  loading: boolean;
  dbConfigured: boolean;
  needsSetup: boolean;
  message?: string;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [bootstrap, setBootstrap] = useState<BootstrapState>({
    loading: true,
    dbConfigured: true,
    needsSetup: false,
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/bootstrap/")
      .then((res) => res.json())
      .then(
        (data: {
          dbConfigured?: boolean;
          needsSetup?: boolean;
          message?: string;
        }) => {
          if (!active) return;
          setBootstrap({
            loading: false,
            dbConfigured: Boolean(data.dbConfigured),
            needsSetup: Boolean(data.needsSetup),
            message: data.message,
          });
        }
      )
      .catch(() => {
        if (!active) return;
        setBootstrap({
          loading: false,
          dbConfigured: false,
          needsSetup: false,
          message: "Unable to check database status.",
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = bootstrap.needsSetup
        ? "/api/admin/bootstrap/"
        : "/api/auth/login/";
      const payload = bootstrap.needsSetup
        ? { name, email, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setSubmitting(false);
        return;
      }

      router.push("/admin/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy-50/70 via-slate-50 to-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900/65 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to www.cinors.in
          </Link>
          <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-full">
            Admin Portal
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl shadow-navy-950/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-navy-950">
                {bootstrap.needsSetup ? "Setup Super Admin" : "CINORS Admin"}
              </h1>
              <p className="text-xs text-navy-900/60">
                {bootstrap.needsSetup
                  ? "Create your first Super Admin account to initialize RBAC."
                  : "Sign in to manage leads, analytics, and team access."}
              </p>
            </div>
          </div>

          {bootstrap.loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-navy-900/60">
              <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
              Checking server configuration...
            </div>
          ) : !bootstrap.dbConfigured ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-800">
                <Database className="w-4 h-4 shrink-0" />
                Database Connection Required
              </div>
              <p className="leading-relaxed text-amber-800/90">
                {bootstrap.message ||
                  "Add DATABASE_URL (Neon Postgres) and AUTH_SECRET to your .env.local or Vercel Environment Variables, then reload."}
              </p>
              <pre className="bg-slate-900 text-slate-100 rounded-lg p-2.5 text-[11px] overflow-x-auto">
{`DATABASE_URL=postgresql://...
AUTH_SECRET=replace-with-32-char-random-secret`}
              </pre>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-3.5 py-3 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {bootstrap.needsSetup && (
                <div>
                  <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. CINORS"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-navy-950 placeholder-slate-400 outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="admin@cinors.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-navy-950 placeholder-slate-400 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1.5">
                  Password {bootstrap.needsSetup && "(min 8 characters)"}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={bootstrap.needsSetup ? 8 : 1}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-navy-950 placeholder-slate-400 outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-orange-500/20 text-sm cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {bootstrap.needsSetup ? "Creating Account..." : "Signing In..."}
                  </>
                ) : bootstrap.needsSetup ? (
                  "Create Super Admin & Continue"
                ) : (
                  "Sign In to Dashboard"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
