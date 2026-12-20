"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  Loader2,
  Megaphone,
  RefreshCw,
} from "lucide-react";
import type { Ga4ReportData } from "@/lib/ga4";
import type { MetaAdsReportData } from "@/lib/metaAds";

type Ga4Response =
  | Ga4ReportData
  | { configured: false; missing: string[] }
  | { error: string };

type MetaResponse =
  | MetaAdsReportData
  | { configured: false; missing: string[]; adAccountId: string }
  | { error: string };

function formatDuration(seconds: number): string {
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

function formatMoney(amount: number, currency = "INR"): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function Ga4AnalyticsTab() {
  const [days, setDays] = useState<7 | 28 | 90>(28);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Ga4Response | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/ga4/?days=${days}`);
      const json = (await res.json()) as Ga4Response;
      setData(json);
    } catch {
      setData({ error: "Network error loading Google Analytics." });
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-navy-900/65">
          <Activity className="w-4 h-4 text-orange-500 shrink-0" />
          <span>
            Measurement ID{" "}
            <code className="text-orange-600 font-semibold">G-09GN25DPCY</code>{" "}
            &bull; Google Ads{" "}
            <code className="text-orange-600 font-semibold">AW-18611738019</code>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value) as 7 | 28 | 90)}
            className="min-h-[40px] bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-navy-950 outline-none"
          >
            <option value={7}>Last 7 Days</option>
            <option value={28}>Last 28 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-navy-900 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-navy-900/60">
          <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
          Loading GA4 traffic &amp; conversion metrics...
        </div>
      ) : data && "error" in data ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-xs text-rose-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">GA4 API Error</p>
            <p className="text-rose-700 mt-1">{data.error}</p>
          </div>
        </div>
      ) : data && !data.configured ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-navy-950">
              Connect Google Analytics 4 Data API
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold uppercase text-[10px]">
              Credentials Needed
            </span>
          </div>
          <p className="text-navy-900/70 leading-relaxed">
            Your GA4 tag (<code>G-09GN25DPCY</code>) is already collecting live
            website data. To pull those charts directly into this dashboard, add
            these environment variables in Vercel:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-navy-900/80">
            <li>
              <code>GA4_PROPERTY_ID</code> — your numeric GA4 Property ID (from
              GA4 Admin &rarr; Property Details)
            </li>
            <li>
              <code>GOOGLE_SERVICE_ACCOUNT_JSON</code> — JSON key for a Google
              Cloud Service Account added as a <strong>Viewer</strong> in GA4
              Property Access Management
            </li>
          </ul>
          <p className="text-navy-900/55">
            Missing right now:{" "}
            <code className="text-amber-700 font-semibold">
              {data.missing.join(", ")}
            </code>
          </p>
        </div>
      ) : data && data.configured ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {[
              { label: "Active Users", value: data.totals.activeUsers.toLocaleString() },
              { label: "Sessions", value: data.totals.sessions.toLocaleString() },
              { label: "Page Views", value: data.totals.screenPageViews.toLocaleString() },
              {
                label: "Engagement Rate",
                value: `${Math.round(data.totals.engagementRate * 100)}%`,
              },
              {
                label: "Avg Session",
                value: formatDuration(data.totals.averageSessionDuration),
              },
              {
                label: "Conversions",
                value: data.totals.conversions.toLocaleString(),
                accent: "text-orange-600",
              },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-navy-900/50">
                  {k.label}
                </p>
                <p className={`text-xl sm:text-2xl font-black mt-1 ${k.accent || "text-navy-950"}`}>
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Daily Sessions */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-navy-950 mb-4">
                Daily Sessions ({data.rangeDays}d)
              </h3>
              {data.daily.length === 0 ? (
                <p className="text-xs text-navy-900/50 py-10 text-center">
                  No daily sessions in this window.
                </p>
              ) : (
                <div className="h-44 flex items-end gap-1 sm:gap-1.5 pt-4">
                  {(() => {
                    const max = Math.max(1, ...data.daily.map((d) => d.sessions));
                    return data.daily.slice(-28).map((d) => (
                      <div
                        key={d.date}
                        title={`${d.date}: ${d.sessions} sessions, ${d.activeUsers} users`}
                        className="flex-1 flex flex-col items-center gap-1 min-w-0"
                      >
                        <div className="w-full bg-slate-100 rounded-t h-32 flex items-end overflow-hidden">
                          <div
                            style={{
                              height: `${Math.max(6, Math.round((d.sessions / max) * 100))}%`,
                            }}
                            className="w-full bg-gradient-to-t from-sky-600 to-sky-400 rounded-t"
                          />
                        </div>
                        <span className="text-[8px] sm:text-[9px] text-navy-900/45 truncate w-full text-center">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              )}
            </div>

            {/* Devices */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-navy-950 mb-4">
                Sessions by Device
              </h3>
              <div className="space-y-3 text-xs">
                {data.devices.map((dev) => {
                  const pct =
                    data.totals.sessions > 0
                      ? Math.round((dev.sessions / data.totals.sessions) * 100)
                      : 0;
                  return (
                    <div key={dev.device} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="capitalize text-navy-900 font-medium">
                          {dev.device}
                        </span>
                        <span className="text-navy-950 font-bold">
                          {dev.sessions} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full bg-orange-500 rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Channels */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-navy-950 mb-3">
                Traffic Channels
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] uppercase text-navy-900/50">
                      <th className="py-2">Channel</th>
                      <th className="py-2 text-right">Users</th>
                      <th className="py-2 text-right">Sessions</th>
                      <th className="py-2 text-right">Conv.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.channels.map((ch) => (
                      <tr key={ch.channel}>
                        <td className="py-2.5 text-navy-950 font-medium">
                          {ch.channel}
                        </td>
                        <td className="py-2.5 text-right text-navy-900/70">
                          {ch.users}
                        </td>
                        <td className="py-2.5 text-right text-navy-950 font-semibold">
                          {ch.sessions}
                        </td>
                        <td className="py-2.5 text-right text-orange-600 font-bold">
                          {ch.conversions}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Pages */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-bold text-navy-950 mb-3">
                Top Landing Pages
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] uppercase text-navy-900/50">
                      <th className="py-2">Page Path</th>
                      <th className="py-2 text-right">Users</th>
                      <th className="py-2 text-right">Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.topPages.map((pg) => (
                      <tr key={pg.path}>
                        <td className="py-2.5 text-navy-950 font-mono text-[11px] truncate max-w-[240px]">
                          {pg.path}
                        </td>
                        <td className="py-2.5 text-right text-navy-900/70">
                          {pg.users}
                        </td>
                        <td className="py-2.5 text-right text-navy-950 font-semibold">
                          {pg.views}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function MetaAdsAnalyticsTab() {
  const [preset, setPreset] = useState<"last_7d" | "last_30d" | "last_90d">(
    "last_30d"
  );
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MetaResponse | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/meta/?preset=${preset}`);
      const json = (await res.json()) as MetaResponse;
      setData(json);
    } catch {
      setData({ error: "Network error loading Meta Ads." });
    } finally {
      setLoading(false);
    }
  }, [preset]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-navy-900/65">
          <Megaphone className="w-4 h-4 text-orange-500 shrink-0" />
          <span>
            Meta Pixel{" "}
            <code className="text-orange-600 font-semibold">1123179113682325</code>{" "}
            &bull; Ad Account{" "}
            <code className="text-orange-600 font-semibold">1444694454502505</code>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={preset}
            onChange={(e) =>
              setPreset(
                e.target.value as "last_7d" | "last_30d" | "last_90d"
              )
            }
            className="min-h-[40px] bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-navy-950 outline-none"
          >
            <option value="last_7d">Last 7 Days</option>
            <option value="last_30d">Last 30 Days</option>
            <option value="last_90d">Last 90 Days</option>
          </select>
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-navy-900 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-navy-900/60">
          <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
          Loading Meta Ads campaign insights...
        </div>
      ) : data && "error" in data ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-xs text-rose-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Meta Marketing API Error</p>
            <p className="text-rose-700 mt-1">{data.error}</p>
          </div>
        </div>
      ) : data && !data.configured ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-navy-950">
              Connect Meta Marketing API
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold uppercase text-[10px]">
              Token Needed
            </span>
          </div>
          <p className="text-navy-900/70 leading-relaxed">
            Your Meta Pixel (<code>1123179113682325</code>) is already firing{" "}
            <code>PageView</code>, <code>Lead</code>, and <code>Contact</code>{" "}
            events. To pull live ad spend, reach, clicks, and cost-per-lead for
            Ad Account <code>{data.adAccountId}</code> into this dashboard, add:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-navy-900/80">
            <li>
              <code>META_ACCESS_TOKEN</code> — System User token with{" "}
              <code>ads_read</code> permission from Meta Business Settings
            </li>
            <li>
              <code>META_AD_ACCOUNT_ID</code> (optional — defaults to{" "}
              <code>1444694454502505</code>)
            </li>
          </ul>
        </div>
      ) : data && data.configured ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {[
              {
                label: "Ad Spend",
                value: formatMoney(data.totals.spend, data.currency),
                accent: "text-orange-600",
              },
              { label: "Reach", value: data.totals.reach.toLocaleString() },
              { label: "Impressions", value: data.totals.impressions.toLocaleString() },
              {
                label: "Clicks (CTR)",
                value: `${data.totals.clicks.toLocaleString()} (${data.totals.ctr.toFixed(2)}%)`,
              },
              {
                label: "Meta Leads",
                value: data.totals.leads.toLocaleString(),
                accent: "text-emerald-600",
              },
              {
                label: "Cost / Lead",
                value:
                  data.totals.leads > 0
                    ? formatMoney(data.totals.costPerLead, data.currency)
                    : "—",
              },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-navy-900/50">
                  {k.label}
                </p>
                <p className={`text-lg sm:text-xl font-black mt-1 ${k.accent || "text-navy-950"}`}>
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-navy-950">
                Campaign Performance
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-navy-900/50 bg-slate-50">
                    <th className="py-3 px-4">Campaign</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Spend</th>
                    <th className="py-3 px-4 text-right">Reach</th>
                    <th className="py-3 px-4 text-right">Impr.</th>
                    <th className="py-3 px-4 text-right">Clicks</th>
                    <th className="py-3 px-4 text-right">CTR</th>
                    <th className="py-3 px-4 text-right">Leads</th>
                    <th className="py-3 px-4 text-right">CPL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.campaigns.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-navy-900/50">
                        No campaign insights found for this date range.
                      </td>
                    </tr>
                  ) : (
                    data.campaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <p className="font-bold text-navy-950">{c.name}</p>
                          <p className="text-[10px] text-navy-900/45">{c.objective}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                              c.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-navy-950">
                          {formatMoney(c.spend, data.currency)}
                        </td>
                        <td className="py-3 px-4 text-right text-navy-900/75">
                          {c.reach.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right text-navy-900/75">
                          {c.impressions.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right text-navy-950">
                          {c.clicks.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right text-navy-900/75">
                          {c.ctr.toFixed(2)}%
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-600">
                          {c.leads}
                        </td>
                        <td className="py-3 px-4 text-right text-orange-600 font-semibold">
                          {c.leads > 0
                            ? formatMoney(c.costPerLead, data.currency)
                            : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
