"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  FileText,
  FolderOpen,
  Loader2,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  amountInWords,
  computeQuoteTotals,
  createFreshQuoteState,
  formatInr,
  QUOTE_PRESETS,
  QuoteLineItem,
  QuoteMaterialRow,
  QuoteState,
  SavedQuoteRecord,
  STANDARD_DROPDOWN_OPTIONS,
  todayIsoDate,
} from "@/lib/quoteData";

const LOCAL_DRAFT_KEY = "cinors_admin_quote_draft_v1";

interface ComboInputProps {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  type?: "text" | "number";
  className?: string;
}

function ComboInput({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  type = "text",
  className = "",
}: ComboInputProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || options.some((o) => o.toLowerCase() === q)) return options;
    const matches = options.filter((o) => o.toLowerCase().includes(q));
    return matches.length > 0 ? matches : options;
  }, [options, value]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <input
          type={type}
          step={type === "number" ? "any" : undefined}
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          onFocus={() => !disabled && setOpen(true)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-h-[40px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg pl-3 pr-9 py-2 text-xs text-navy-950 placeholder-slate-400 outline-none disabled:opacity-60"
        />
        <button
          type="button"
          disabled={disabled}
          tabIndex={-1}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle options"
          className="absolute right-1.5 w-7 h-7 rounded-md hover:bg-slate-200/70 flex items-center justify-center text-slate-500 cursor-pointer disabled:opacity-40"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {open && !disabled && filtered.length > 0 && (
        <div className="absolute left-0 right-0 mt-1 z-40 max-h-52 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl py-1">
          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(opt);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs hover:bg-orange-50 hover:text-orange-700 transition-colors cursor-pointer ${
                opt === value
                  ? "bg-orange-50 text-orange-700 font-bold"
                  : "text-navy-950"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface QuoteGeneratorTabProps {
  canEdit: boolean;
  canDelete: boolean;
  onNotify: (type: "success" | "error", text: string) => void;
}

function parsePipeRows(text: string): string[][] {
  return String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split("|").map((x) => x.trim()));
}

function parseLines(text: string): string[] {
  return String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function renderBoldText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function QuoteGeneratorTab({
  canEdit,
  canDelete,
  onNotify,
}: QuoteGeneratorTabProps) {
  const [state, setState] = useState<QuoteState>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
        if (raw) {
          return { ...createFreshQuoteState(), ...JSON.parse(raw) };
        }
      } catch {
        // ignore storage errors
      }
    }
    return createFreshQuoteState();
  });

  const [activeQuoteId, setActiveQuoteId] = useState<number | null>(null);
  const [savedQuotes, setSavedQuotes] = useState<SavedQuoteRecord[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [mobileView, setMobileView] = useState<"editor" | "preview">("editor");
  const [areaInputs, setAreaInputs] = useState<
    Record<number, { l: string; w: string }>
  >({});

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const fetchSavedQuotes = useCallback(async () => {
    setLoadingSaved(true);
    try {
      const res = await fetch("/api/quotes/");
      if (!res.ok) return;
      const json = (await res.json()) as { quotes?: SavedQuoteRecord[] };
      setSavedQuotes(json.quotes || []);
    } catch {
      // silent
    } finally {
      setLoadingSaved(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedQuotes();
  }, [fetchSavedQuotes]);

  const updateField = <K extends keyof QuoteState>(
    key: K,
    val: QuoteState[K]
  ) => {
    setState((prev) => ({ ...prev, [key]: val }));
  };

  const updateItem = (
    idx: number,
    patch: Partial<QuoteLineItem>
  ) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const removeItem = (idx: number) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const applyAreaSqft = (idx: number) => {
    const dims = areaInputs[idx];
    const l = Number(dims?.l || 0);
    const w = Number(dims?.w || 0);
    if (!l || !w) {
      onNotify("error", "Enter length and width in metres first.");
      return;
    }
    updateItem(idx, {
      qty: Math.round(l * w * 10.7639),
      unit: "Sq.ft",
    });
  };

  const updateMatRow = (idx: number, patch: Partial<QuoteMaterialRow>) => {
    setState((prev) => ({
      ...prev,
      matRows: prev.matRows.map((row, i) =>
        i === idx ? { ...row, ...patch } : row
      ),
    }));
  };

  const handleNewQuote = () => {
    if (
      !window.confirm(
        "Start a new quote? Client and line items will reset (company & bank details are kept)."
      )
    ) {
      return;
    }
    setActiveQuoteId(null);
    setState((prev) =>
      createFreshQuoteState({
        bName: prev.bName,
        bHolder: prev.bHolder,
        bAcc: prev.bAcc,
        bIfsc: prev.bIfsc,
        bBranch: prev.bBranch,
        bGstin: prev.bGstin,
        company: prev.company,
        web: prev.web,
        email: prev.email,
        phone: prev.phone,
        addr: prev.addr,
        signName: prev.signName,
        signTitle: prev.signTitle,
        signMobile: prev.signMobile,
      })
    );
  };

  const handleSaveQuote = async () => {
    if (!canEdit || saving) return;
    setSaving(true);
    try {
      const endpoint = activeQuoteId
        ? `/api/quotes/${activeQuoteId}/`
        : "/api/quotes/";
      const method = activeQuoteId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: state }),
      });

      const json = (await res.json()) as {
        quote?: SavedQuoteRecord;
        error?: string;
      };
      if (!res.ok || !json.quote) {
        onNotify("error", json.error || "Failed to save quote.");
        return;
      }

      setActiveQuoteId(json.quote.id);
      onNotify("success", `Quote ${json.quote.quote_no} saved.`);
      await fetchSavedQuotes();
    } catch {
      onNotify("error", "Network error saving quote.");
    } finally {
      setSaving(false);
    }
  };

  const handleLoadQuote = (rec: SavedQuoteRecord) => {
    setState({ ...createFreshQuoteState(), ...rec.data });
    setActiveQuoteId(rec.id);
    setShowSavedDrawer(false);
    onNotify("success", `Loaded quote ${rec.quote_no}.`);
  };

  const handleDeleteQuote = async (id: number, qNo: string) => {
    if (!canDelete) return;
    if (!window.confirm(`Delete saved quote ${qNo}?`)) return;
    try {
      const res = await fetch(`/api/quotes/${id}/`, { method: "DELETE" });
      if (!res.ok) {
        onNotify("error", "Failed to delete quote.");
        return;
      }
      if (activeQuoteId === id) setActiveQuoteId(null);
      onNotify("success", `Deleted quote ${qNo}.`);
      await fetchSavedQuotes();
    } catch {
      onNotify("error", "Network error deleting quote.");
    }
  };

  const handlePrintPdf = () => {
    const prevTitle = document.title;
    document.title =
      "CINORS Quote " +
      state.qNo.replace(/\//g, "-") +
      (state.cName ? " - " + state.cName : "");
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  const totals = useMemo(() => computeQuoteTotals(state), [state]);
  const formattedDate = useMemo(() => {
    if (!state.qDate) return "";
    const d = new Date(state.qDate);
    if (Number.isNaN(d.getTime())) return state.qDate;
    return d
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/ /g, "-")
      .toUpperCase();
  }, [state.qDate]);

  const substituteTokens = (txt: string) =>
    String(txt || "")
      .replace(/\{company\}/g, state.company || "CINORS")
      .replace(/\{days\}/g, String(state.qValid || 10));

  const critRows = useMemo(() => parsePipeRows(state.crit), [state.crit]);
  const schedRows = useMemo(() => parsePipeRows(state.sched), [state.sched]);
  const validityLines = useMemo(
    () => parseLines(state.validity),
    [state.validity]
  );
  const termsList = useMemo(
    () =>
      parseLines(state.terms).map((l) => {
        const idx = l.indexOf(":");
        return idx > 0
          ? [l.slice(0, idx), l.slice(idx + 1).trim()]
          : ["", l];
      }),
    [state.terms]
  );

  const bankEntries = useMemo(
    () =>
      [
        ["Bank name", state.bName],
        ["Account holder", state.bHolder],
        ["Account number", state.bAcc],
        ["IFSC code", state.bIfsc],
        ["Branch", state.bBranch],
        ["GSTIN", state.bGstin],
      ].filter(([, v]) => Boolean(v && v.trim())),
    [state.bAcc, state.bBranch, state.bGstin, state.bHolder, state.bIfsc, state.bName]
  );

  const renderPageFrame = (key: string, body: React.ReactNode) => (
    <div
      key={key}
      className="cinors-quote-page bg-white w-full max-w-[794px] mx-auto mb-5 border border-slate-200 rounded-lg px-6 py-7 sm:px-10 sm:py-8 shadow-md text-[12px] leading-relaxed text-[#1c2740] flex flex-col"
    >
      <div className="flex justify-between items-center border-b-[3px] border-orange-500 pb-3 mb-5">
        <img
          src="/images/cinors-logo.png"
          alt="CINORS"
          className="h-8 w-auto object-contain"
        />
        <div className="text-right text-[11px] text-slate-500">
          <div>Ref: {state.qNo}</div>
          <div>{formattedDate}</div>
        </div>
      </div>

      <div className="pb-4 flex-1">{body}</div>

      <div className="mt-auto pt-2.5 border-t border-slate-200 text-slate-500 text-[10.5px] flex flex-wrap gap-x-4 gap-y-1 justify-center text-center">
        {[state.web, state.email, state.phone].filter(Boolean).map((v) => (
          <span key={v}>{v}</span>
        ))}
        {state.addr && <span className="basis-full">{state.addr}</span>}
      </div>
    </div>
  );

  const splitShare = Math.min(100, Math.max(0, Number(state.splitPct) || 0)) / 100;
  const splitInvoiceBase = Math.round(totals.sub * splitShare);
  const splitInvoiceGst = Math.round(
    (splitInvoiceBase * (Number(state.gst) || 0)) / 100
  );
  const splitLabour = Math.round(totals.sub) - splitInvoiceBase;

  return (
    <div className="space-y-4">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background: #fff !important;
          }
          .cinors-no-print {
            display: none !important;
          }
          .cinors-print-root {
            display: block !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .cinors-quote-page {
            border: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            max-width: none !important;
            width: 210mm !important;
            min-height: 296mm !important;
            padding: 12mm 14mm 9mm !important;
            break-after: page;
          }
          .cinors-quote-page:last-child {
            break-after: auto;
          }
          .cinors-quote-page * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          tr,
          .cinors-sign-block {
            break-inside: avoid;
          }
        }
      `}</style>

      {/* Top Action Bar */}
      <div className="cinors-no-print bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleNewQuote}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-navy-950 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Quote
          </button>

          {canEdit && (
            <button
              type="button"
              onClick={handleSaveQuote}
              disabled={saving}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {activeQuoteId ? "Update Saved" : "Save Quote"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowSavedDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-navy-950 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-orange-500" />
            Saved ({savedQuotes.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Editor / Preview Switch */}
          <div className="xl:hidden inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setMobileView("editor")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                mobileView === "editor"
                  ? "bg-white text-navy-950 shadow-xs"
                  : "text-navy-900/60"
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMobileView("preview")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                mobileView === "preview"
                  ? "bg-white text-navy-950 shadow-xs"
                  : "text-navy-900/60"
              }`}
            >
              Preview
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white shadow-md shadow-orange-500/20 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Saved Quotes Drawer */}
      {showSavedDrawer && (
        <div className="cinors-no-print bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-950 flex items-center gap-2">
              <FileText className="w-4 h-4 text-orange-500" />
              Saved Quotations
            </h3>
            <button
              type="button"
              onClick={() => setShowSavedDrawer(false)}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900/70 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {loadingSaved ? (
            <div className="py-6 text-center text-xs text-navy-900/50">
              Loading saved quotes...
            </div>
          ) : savedQuotes.length === 0 ? (
            <div className="py-6 text-center text-xs text-navy-900/50">
              No saved quotes yet. Click <strong>Save Quote</strong> to store one in Neon Postgres.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto">
              {savedQuotes.map((q) => (
                <div
                  key={q.id}
                  className={`border rounded-xl p-3 text-xs flex flex-col justify-between gap-2 ${
                    activeQuoteId === q.id
                      ? "border-orange-400 bg-orange-50/50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-navy-950 truncate">
                        {q.quote_no}
                      </span>
                      <span className="text-[10px] text-navy-900/50">
                        {q.quote_date}
                      </span>
                    </div>
                    <p className="font-semibold text-navy-900 mt-1 truncate">
                      {q.client_name || "Unnamed Client"}
                    </p>
                    <p className="text-navy-900/55 truncate">
                      {q.client_site || q.project_title}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                    <span className="font-black text-emerald-700">
                      ₹{formatInr(q.total_amount)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleLoadQuote(q)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-orange-400 font-bold text-navy-950 cursor-pointer"
                      >
                        Load
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteQuote(q.id, q.quote_no)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid xl:grid-cols-[minmax(420px,520px)_1fr] gap-6 items-start">
        {/* LEFT: EDITOR */}
        <section
          className={`cinors-no-print space-y-4 ${
            mobileView === "preview" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Panel 1: Client & Quote Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
            <h2 className="text-sm font-black text-navy-950">
              Client &amp; Quote Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Client Name
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={state.cName}
                  onChange={(e) => updateField("cName", e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-2 text-xs text-navy-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Client Phone
                </label>
                <input
                  type="tel"
                  disabled={!canEdit}
                  value={state.cPhone}
                  onChange={(e) => updateField("cPhone", e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-2 text-xs text-navy-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Client Email (optional)
                </label>
                <input
                  type="email"
                  disabled={!canEdit}
                  value={state.cEmail}
                  onChange={(e) => updateField("cEmail", e.target.value)}
                  placeholder="client@example.com"
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-2 text-xs text-navy-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Place / Site Location
                </label>
                <ComboInput
                  disabled={!canEdit}
                  value={state.cSite}
                  onChange={(v) => updateField("cSite", v)}
                  options={STANDARD_DROPDOWN_OPTIONS.locations}
                  placeholder="Select or type city..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Reference Code
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={state.qNo}
                  onChange={(e) => updateField("qNo", e.target.value)}
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-2 text-xs text-navy-950 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest">
                    Quote Date
                  </label>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => updateField("qDate", todayIsoDate())}
                      className="text-[10px] font-bold text-orange-600 hover:underline cursor-pointer"
                    >
                      Today
                    </button>
                  )}
                </div>
                <input
                  type="date"
                  disabled={!canEdit}
                  value={state.qDate}
                  onChange={(e) => updateField("qDate", e.target.value)}
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-2 text-xs text-navy-950 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Subject
                </label>
                <ComboInput
                  disabled={!canEdit}
                  value={state.subject}
                  onChange={(v) => updateField("subject", v)}
                  options={STANDARD_DROPDOWN_OPTIONS.subjects}
                  placeholder="Select or type subject..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Project Title
                </label>
                <ComboInput
                  disabled={!canEdit}
                  value={state.qTitle}
                  onChange={(v) => updateField("qTitle", v)}
                  options={STANDARD_DROPDOWN_OPTIONS.projectTitles}
                  placeholder="Select or type project title..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Proposal Valid (Days)
                </label>
                <ComboInput
                  type="number"
                  disabled={!canEdit}
                  value={String(state.qValid)}
                  onChange={(v) => updateField("qValid", Number(v) || 0)}
                  options={STANDARD_DROPDOWN_OPTIONS.validityDays}
                  placeholder="10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  GST %
                </label>
                <ComboInput
                  type="number"
                  disabled={!canEdit}
                  value={String(state.gst)}
                  onChange={(v) => updateField("gst", Number(v) || 0)}
                  options={STANDARD_DROPDOWN_OPTIONS.gstRates}
                  placeholder="18"
                />
              </div>
            </div>
          </div>

          {/* Panel 2: Line Items */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
            <h2 className="text-sm font-black text-navy-950">Line Items</h2>

            {canEdit && (
              <div className="flex flex-wrap gap-1.5">
                {QUOTE_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() =>
                      updateField("items", [
                        ...state.items,
                        {
                          desc: preset.desc,
                          spec: preset.spec,
                          unit: preset.unit,
                          qty: 1,
                          rate: preset.rate,
                        },
                      ])
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-[11px] font-bold text-navy-950 cursor-pointer"
                  >
                    + {preset.name}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {state.items.map((it, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-2.5"
                >
                  <div>
                    <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={it.desc}
                      onChange={(e) => updateItem(idx, { desc: e.target.value })}
                      className="w-full min-h-[38px] bg-white border border-slate-200 focus:border-orange-500 rounded-lg px-3 py-1.5 text-xs text-navy-950 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                        Unit
                      </label>
                      <ComboInput
                        disabled={!canEdit}
                        value={it.unit}
                        onChange={(v) => updateItem(idx, { unit: v })}
                        options={STANDARD_DROPDOWN_OPTIONS.units}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                        Qty
                      </label>
                      <input
                        type="number"
                        step="any"
                        disabled={!canEdit}
                        value={it.qty}
                        onChange={(e) =>
                          updateItem(idx, { qty: Number(e.target.value) || 0 })
                        }
                        className="w-full min-h-[40px] bg-white border border-slate-200 focus:border-orange-500 rounded-lg px-2.5 py-1.5 text-xs text-navy-950 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                        Rate (₹)
                      </label>
                      <input
                        type="number"
                        step="any"
                        disabled={!canEdit}
                        value={it.rate}
                        onChange={(e) =>
                          updateItem(idx, { rate: Number(e.target.value) || 0 })
                        }
                        className="w-full min-h-[40px] bg-white border border-slate-200 focus:border-orange-500 rounded-lg px-2.5 py-1.5 text-xs text-navy-950 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                        Amount
                      </label>
                      <input
                        type="text"
                        disabled
                        value={formatInr(
                          (Number(it.qty) || 0) * (Number(it.rate) || 0)
                        )}
                        className="w-full min-h-[40px] bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-navy-950"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                      Specification (one point per line)
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canEdit}
                      value={it.spec}
                      onChange={(e) => updateItem(idx, { spec: e.target.value })}
                      className="w-full bg-white border border-slate-200 focus:border-orange-500 rounded-lg p-2.5 text-xs text-navy-950 outline-none"
                    />
                  </div>

                  {canEdit && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] text-navy-900/55">
                        Area from metres:
                      </span>
                      <input
                        type="number"
                        step="any"
                        placeholder="L m"
                        value={areaInputs[idx]?.l || ""}
                        onChange={(e) =>
                          setAreaInputs((prev) => ({
                            ...prev,
                            [idx]: { l: e.target.value, w: prev[idx]?.w || "" },
                          }))
                        }
                        className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-navy-950"
                      />
                      <input
                        type="number"
                        step="any"
                        placeholder="W m"
                        value={areaInputs[idx]?.w || ""}
                        onChange={(e) =>
                          setAreaInputs((prev) => ({
                            ...prev,
                            [idx]: { l: prev[idx]?.l || "", w: e.target.value },
                          }))
                        }
                        className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-navy-950"
                      />
                      <button
                        type="button"
                        onClick={() => applyAreaSqft(idx)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-orange-400 text-[11px] font-bold text-navy-950 cursor-pointer"
                      >
                        Set qty (Sq.ft)
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="ml-auto px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[11px] font-bold text-rose-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {canEdit && (
              <button
                type="button"
                onClick={() =>
                  updateField("items", [
                    ...state.items,
                    { desc: "", spec: "", unit: "Nos", qty: 1, rate: 0 },
                  ])
                }
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-navy-950 cursor-pointer"
              >
                + Blank item
              </button>
            )}
          </div>

          {/* Panel 3: Cover Letter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2 shadow-sm">
            <h2 className="text-sm font-black text-navy-950">Cover Letter</h2>
            <p className="text-[11px] text-navy-900/55">
              Blank line between paragraphs, <code>**bold**</code> supported.
            </p>
            <textarea
              rows={7}
              disabled={!canEdit}
              value={state.letter}
              onChange={(e) => updateField("letter", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl p-3 text-xs text-navy-950 outline-none"
            />
          </div>

          {/* Panel 4: Material Specification & Design Criteria */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-black text-navy-950">
                Specification &amp; Design Criteria
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-950 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={state.incSpec}
                  onChange={(e) => updateField("incSpec", e.target.checked)}
                  className="rounded border-slate-300 text-orange-500"
                />
                Show on Quote
              </label>
            </div>

            <div className="space-y-2.5">
              {state.matRows.map((row, idx) => {
                const brandOptions =
                  STANDARD_DROPDOWN_OPTIONS.brandsByComponent[row.component] ||
                  STANDARD_DROPDOWN_OPTIONS.allStandardBrands;
                return (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                          Component
                        </label>
                        <ComboInput
                          disabled={!canEdit}
                          value={row.component}
                          onChange={(v) => updateMatRow(idx, { component: v })}
                          options={STANDARD_DROPDOWN_OPTIONS.componentNames}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                          Make / Brand
                        </label>
                        <ComboInput
                          disabled={!canEdit}
                          value={row.make}
                          onChange={(v) => updateMatRow(idx, { make: v })}
                          options={brandOptions}
                          placeholder="Select or type brand..."
                        />
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={row.specification}
                        onChange={(e) =>
                          updateMatRow(idx, { specification: e.target.value })
                        }
                        placeholder="Size / specification"
                        className="flex-1 bg-white border border-slate-200 focus:border-orange-500 rounded-lg px-3 py-1.5 text-xs text-navy-950 outline-none"
                      />
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "matRows",
                              state.matRows.filter((_, i) => i !== idx)
                            )
                          }
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Remove row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    updateField("matRows", [
                      ...state.matRows,
                      { component: "", specification: "", make: "" },
                    ])
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-navy-950 cursor-pointer"
                >
                  + Add Material Row
                </button>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                Design Criteria Rows (Item | Value)
              </label>
              <textarea
                rows={4}
                disabled={!canEdit}
                value={state.crit}
                onChange={(e) => updateField("crit", e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl p-3 text-xs text-navy-950 outline-none"
              />
            </div>
          </div>

          {/* Panel 5: Terms & Conditions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
            <h2 className="text-sm font-black text-navy-950">
              Terms &amp; Conditions
            </h2>
            <div>
              <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                Terms (Label: text — &#123;company&#125; and &#123;days&#125; auto-fill)
              </label>
              <textarea
                rows={7}
                disabled={!canEdit}
                value={state.terms}
                onChange={(e) => updateField("terms", e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl p-3 text-xs text-navy-950 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                Payment Schedule (% | Stage)
              </label>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={state.sched}
                onChange={(e) => updateField("sched", e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl p-3 text-xs text-navy-950 outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                Proposal Validity (one point per line)
              </label>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={state.validity}
                onChange={(e) => updateField("validity", e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-xl p-3 text-xs text-navy-950 outline-none"
              />
            </div>
          </div>

          {/* Panel 6: Bank & Company Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
            <h2 className="text-sm font-black text-navy-950">
              Bank Account, Company &amp; Signatory
            </h2>
            <p className="text-[11px] text-navy-900/55">
              Bank section appears on the quote once at least one bank field is filled.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  ["bName", "Bank name"],
                  ["bHolder", "Account holder"],
                  ["bAcc", "Account number"],
                  ["bIfsc", "IFSC code"],
                  ["bBranch", "Branch"],
                  ["bGstin", "GSTIN"],
                  ["company", "Company name"],
                  ["web", "Website"],
                  ["email", "Email"],
                  ["phone", "Company phone"],
                  ["signName", "Signatory name"],
                  ["signMobile", "Signatory mobile"],
                ] as const
              ).map(([k, label]) => (
                <div key={k}>
                  <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                    {label}
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={state[k]}
                    onChange={(e) => updateField(k, e.target.value)}
                    className="w-full min-h-[38px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-1.5 text-xs text-navy-950 outline-none"
                  />
                </div>
              ))}

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Signatory Designation
                </label>
                <ComboInput
                  disabled={!canEdit}
                  value={state.signTitle}
                  onChange={(v) => updateField("signTitle", v)}
                  options={STANDARD_DROPDOWN_OPTIONS.signatoryTitles}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-black text-navy-900/55 uppercase tracking-widest mb-1">
                  Company Address
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={state.addr}
                  onChange={(e) => updateField("addr", e.target.value)}
                  className="w-full min-h-[38px] bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white rounded-lg px-3 py-1.5 text-xs text-navy-950 outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-950 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={state.incSplit}
                  onChange={(e) => updateField("incSplit", e.target.checked)}
                  className="rounded border-slate-300 text-orange-500"
                />
                Add invoice / labour payment split page
              </label>
              {state.incSplit && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-navy-900/60">Invoice share (%):</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    disabled={!canEdit}
                    value={state.splitPct}
                    onChange={(e) =>
                      updateField("splitPct", Number(e.target.value) || 0)
                    }
                    className="w-20 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-navy-950"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT: LIVE A4 PREVIEW */}
        <section
          className={`cinors-print-root overflow-x-auto ${
            mobileView === "editor" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Page 1: Cover Letter */}
          {renderPageFrame(
            "p1",
            <>
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th
                      colSpan={2}
                      className="bg-[#13244a] text-white font-semibold text-left px-2.5 py-1.5 text-[11px]"
                    >
                      CLIENT DETAILS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2.5 py-1.5">
                      Client name
                    </td>
                    <td className="px-2.5 py-1.5">{state.cName || "—"}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2.5 py-1.5">
                      Place
                    </td>
                    <td className="px-2.5 py-1.5">{state.cSite || "—"}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2.5 py-1.5">
                      Reference code
                    </td>
                    <td className="px-2.5 py-1.5">{state.qNo}</td>
                  </tr>
                  {state.cPhone && (
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2.5 py-1.5">
                        Phone
                      </td>
                      <td className="px-2.5 py-1.5">{state.cPhone}</td>
                    </tr>
                  )}
                  {state.cEmail && (
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2.5 py-1.5">
                        Email
                      </td>
                      <td className="px-2.5 py-1.5">{state.cEmail}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="text-[14px] font-bold text-[#0a1730] my-6 underline decoration-orange-500 underline-offset-4">
                Subject: {state.subject}
              </div>

              <div className="space-y-3">
                <p>Dear Sir/Madam,</p>
                {String(state.letter || "")
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .map((p, idx) => (
                    <p key={idx}>{renderBoldText(p)}</p>
                  ))}
                <p className="pt-2">
                  Best regards,
                  <br />
                  <b>{state.signName || state.company}</b>
                </p>
              </div>
            </>
          )}

          {/* Page 2: Cost Estimation */}
          {renderPageFrame(
            "p2",
            <>
              <h3 className="mb-2 text-[12px] font-bold bg-[#0a1730] text-white px-2.5 py-1.5 rounded-[3px]">
                DETAILED COST ESTIMATION
              </h3>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#13244a] text-white text-[11px]">
                    <th className="text-left px-2 py-1.5 w-7">Sl.</th>
                    <th className="text-left px-2 py-1.5">
                      Description &amp; specification
                    </th>
                    <th className="text-left px-2 py-1.5">Unit</th>
                    <th className="text-right px-2 py-1.5">Qty</th>
                    <th className="text-right px-2 py-1.5">Rate (₹)</th>
                    <th className="text-right px-2 py-1.5">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {state.items.map((it, idx) => {
                    const specLines = parseLines(it.spec);
                    const amount = (Number(it.qty) || 0) * (Number(it.rate) || 0);
                    return (
                      <tr key={idx} className="border-b border-slate-200 align-top">
                        <td className="px-2 py-1.5">{idx + 1}</td>
                        <td className="px-2 py-1.5">
                          <b>{it.desc}</b>
                          {specLines.length > 0 && (
                            <ul className="list-disc pl-4 mt-1 text-[#33405a] space-y-0.5">
                              {specLines.map((line, lIdx) => (
                                <li key={lIdx}>{line}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                        <td className="px-2 py-1.5">{it.unit}</td>
                        <td className="px-2 py-1.5 text-right whitespace-nowrap">
                          {formatInr(it.qty)}
                        </td>
                        <td className="px-2 py-1.5 text-right whitespace-nowrap">
                          {formatInr(it.rate)}
                        </td>
                        <td className="px-2 py-1.5 text-right whitespace-nowrap font-bold">
                          {formatInr(amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <table className="w-full border-collapse mt-2">
                <tbody>
                  <tr>
                    <td className="text-right px-2 py-1">Total (basic)</td>
                    <td className="text-right px-2 py-1 w-32 font-bold">
                      {formatInr(totals.sub)}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-right px-2 py-1">
                      GST @ {state.gst}%
                    </td>
                    <td className="text-right px-2 py-1">
                      {formatInr(totals.gstAmount)}
                    </td>
                  </tr>
                  <tr className="bg-[#0a1730] text-white font-bold text-[13px]">
                    <td className="text-right px-2 py-2">Total including GST</td>
                    <td className="text-right px-2 py-2 whitespace-nowrap">
                      ₹ {formatInr(totals.total)}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="mt-2 italic text-slate-500">
                Rupees {amountInWords(totals.total)} only
              </div>
            </>
          )}

          {/* Page 3 (optional): Material Specification & Design Criteria */}
          {state.incSpec && (state.matRows.length > 0 || critRows.length > 0) &&
            renderPageFrame(
              "p2b",
              <>
                {state.matRows.length > 0 && (
                  <>
                    <h3 className="mb-2 text-[12px] font-bold bg-[#0a1730] text-white px-2.5 py-1.5 rounded-[3px]">
                      MATERIAL SPECIFICATION
                    </h3>
                    <table className="w-full border-collapse mb-4">
                      <thead>
                        <tr className="bg-[#13244a] text-white text-[11px]">
                          <th className="text-left px-2 py-1.5">Component</th>
                          <th className="text-left px-2 py-1.5">
                            Size / specification
                          </th>
                          <th className="text-left px-2 py-1.5">Make / brand</th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.matRows.map((r, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-slate-200 align-top"
                          >
                            <td className="px-2 py-1.5 font-bold">
                              {r.component}
                            </td>
                            <td className="px-2 py-1.5">{r.specification}</td>
                            <td className="px-2 py-1.5">{r.make}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}

                {critRows.length > 0 && (
                  <>
                    <h3 className="mt-4 mb-2 text-[12px] font-bold bg-[#0a1730] text-white px-2.5 py-1.5 rounded-[3px]">
                      DESIGN CRITERIA
                    </h3>
                    <table className="w-full border-collapse">
                      <tbody>
                        {critRows.map((r, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-slate-200 align-top"
                          >
                            <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2 py-1.5">
                              {r[0]}
                            </td>
                            <td className="px-2 py-1.5">{r[1] || ""}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </>
            )}

          {/* Page 4: Terms, Validity, Bank, Signatory */}
          {renderPageFrame(
            "p3",
            <>
              <h4 className="mb-1.5 text-[12px] font-bold text-[#0a1730] border-b border-slate-200 pb-1">
                PAYMENT TERMS
              </h4>
              <ul className="space-y-1.5 pl-0 list-none">
                {termsList.map(([label, text], idx) => (
                  <li key={idx} className="relative pl-4">
                    <span className="absolute left-0.5 top-1.5 w-1.5 h-1.5 bg-orange-500" />
                    {label && <b>{renderBoldText(substituteTokens(label))}: </b>}
                    {renderBoldText(substituteTokens(text))}
                    {label.trim() === "Payment Schedule" &&
                      schedRows.length > 0 && (
                        <table className="mt-1.5 ml-4 border-collapse">
                          <tbody>
                            {schedRows.map((r, sIdx) => (
                              <tr key={sIdx}>
                                <td className="font-bold text-[#0a1730] pr-3 py-0.5">
                                  {r[0]}
                                </td>
                                <td className="py-0.5">– {r[1] || ""}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                  </li>
                ))}
              </ul>

              {validityLines.length > 0 && (
                <>
                  <h4 className="mt-5 mb-1.5 text-[12px] font-bold text-[#0a1730] border-b border-slate-200 pb-1">
                    PROPOSAL VALIDITY
                  </h4>
                  <ul className="space-y-1.5 pl-0 list-none">
                    {validityLines.map((line, idx) => (
                      <li key={idx} className="relative pl-4">
                        <span className="absolute left-0.5 top-1.5 w-1.5 h-1.5 bg-orange-500" />
                        {renderBoldText(substituteTokens(line))}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {bankEntries.length > 0 && (
                <>
                  <h4 className="mt-5 mb-1.5 text-[12px] font-bold text-[#0a1730] border-b border-slate-200 pb-1">
                    BANK ACCOUNT DETAILS
                  </h4>
                  <table className="w-full border-collapse">
                    <tbody>
                      {bankEntries.map(([k, v]) => (
                        <tr key={k} className="border-b border-slate-200">
                          <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2 py-1.5">
                            {k}
                          </td>
                          <td className="px-2 py-1.5">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              <div className="cinors-sign-block mt-7 leading-relaxed">
                Best Regards,
                <br />
                <b className="text-[#0a1730]">{state.signName || "\u00a0"}</b>
                <br />
                {state.signTitle && (
                  <>
                    {state.signTitle}
                    <br />
                  </>
                )}
                <b className="text-[#0a1730]">{state.company}</b>
                {state.signMobile && (
                  <>
                    <br />
                    Mobile: {state.signMobile}
                  </>
                )}
              </div>
            </>
          )}

          {/* Optional Split Page */}
          {state.incSplit &&
            renderPageFrame(
              "pSplit",
              <>
                <h3 className="mb-2 text-[12px] font-bold bg-[#0a1730] text-white px-2.5 py-1.5 rounded-[3px]">
                  INVOICE GST PAYMENT SPLIT DETAILS
                </h3>
                <table className="w-full border-collapse mb-6">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2 py-1.5">
                        Total
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        {formatInr(splitInvoiceBase)}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2 py-1.5">
                        GST {state.gst}%
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        {formatInr(splitInvoiceGst)}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2 py-1.5">
                        Grand total
                      </td>
                      <td className="px-2 py-1.5 text-right font-bold">
                        {formatInr(splitInvoiceBase + splitInvoiceGst)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <h3 className="mb-2 text-[12px] font-bold bg-[#0a1730] text-white px-2.5 py-1.5 rounded-[3px]">
                  LABOUR PAYMENT SPLIT DETAILS
                </h3>
                <table className="w-full border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#f4f6fa] font-semibold text-[#0a1730] px-2 py-1.5">
                        Total
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        {formatInr(splitLabour)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
        </section>
      </div>
    </div>
  );
}
