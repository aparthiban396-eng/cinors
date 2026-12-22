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

const LOCAL_DRAFT_KEY = "cinors_admin_quote_draft_v2";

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

interface ScaledA4PageProps {
  scale: number;
  children: React.ReactNode;
}

function ScaledA4Page({ scale, children }: ScaledA4PageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [pageHeight, setPageHeight] = useState(1123);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.offsetHeight;
      if (h > 0) setPageHeight(h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);

  const isScaled = scale < 0.999;

  return (
    <div
      className="cinors-quote-scale-wrap mx-auto mb-5"
      style={{
        width: isScaled ? Math.floor(794 * scale) : 794,
        height: isScaled ? Math.ceil(pageHeight * scale) : undefined,
        overflow: isScaled ? "hidden" : undefined,
      }}
    >
      <div
        ref={pageRef}
        style={{
          fontFamily: "var(--font-display), Montserrat, sans-serif",
          transform: isScaled ? `scale(${scale})` : undefined,
          transformOrigin: "top left",
        }}
        className="cinors-quote-page relative bg-white w-[794px] min-h-[1123px] border border-slate-200 shadow-lg text-[13px] leading-[1.65] text-[#0A1624] flex flex-col overflow-hidden"
      >
        {children}
      </div>
    </div>
  );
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
  const previewRef = useRef<HTMLElement>(null);
  const [previewScale, setPreviewScale] = useState(1);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0 && w < 794) {
        setPreviewScale(w / 794);
      } else {
        setPreviewScale(1);
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener("resize", updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [mobileView]);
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

  const hasSpecPage =
    state.incSpec && (state.matRows.length > 0 || critRows.length > 0);
  const totalPages = 3 + (hasSpecPage ? 1 : 0) + (state.incSplit ? 1 : 0);

  const renderPageFrame = (
    key: string,
    pageNum: number,
    body: React.ReactNode,
    bodyPaddingClass = "px-[56px]"
  ) => (
    <ScaledA4Page key={key} scale={previewScale}>
      {/* Top-right Orange L-Corner Accent */}
      <div className="absolute top-0 right-0 w-[100px] h-[8px] bg-[#FF9322] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[8px] h-[100px] bg-[#FF9322] pointer-events-none" />

      {/* Header */}
      <div className="px-[56px] pt-[34px]">
        <div className="flex justify-between items-end pb-[14px] border-b-2 border-[#0A1624]">
          <img
            src="/images/cinors-quote-logo.png"
            alt="CINORS Structures"
            className="w-[220px] h-[52px] object-contain object-left"
          />
          {pageNum === 1 ? (
            <div className="text-[24px] font-bold tracking-[6px] leading-none text-[#0A1624]">
              QUOTATION
            </div>
          ) : (
            <div className="text-[12px] font-semibold text-[#0A1624]">
              Ref. {state.qNo || "CIN/[TYPE]/[000]"}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className={`${bodyPaddingClass} py-7 flex-1`}>{body}</div>

      {/* Dark Navy Footer Bar */}
      <div className="relative mt-auto h-[82px] px-[56px] bg-[#0A1624] text-white flex flex-col justify-center gap-1 text-[12px]">
        <div className="absolute top-0 left-[56px] w-[64px] h-[6px] bg-[#FF9322]" />
        <div className="flex justify-between gap-x-4 font-semibold">
          <span>{state.web || "www.cinors.in"}</span>
          <span>{state.email || "contact@cinors.in"}</span>
          <span>{state.phone || "94450 95570"}</span>
        </div>
        <div className="flex justify-between gap-x-4 text-[#C3CAD4]">
          <span className="truncate">{state.addr || "Sri Om Nagar, Sriperumbudur – 602105"}</span>
          <span className="shrink-0">
            Page {pageNum} of {totalPages}
          </span>
        </div>
      </div>
    </ScaledA4Page>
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
          .cinors-quote-scale-wrap {
            width: auto !important;
            height: auto !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          .cinors-quote-page {
            transform: none !important;
            border: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            max-width: none !important;
            width: 210mm !important;
            min-height: 297mm !important;
            padding: 0 !important;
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

                  {it.subItems && it.subItems.length > 0 ? (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-navy-900/55 uppercase tracking-widest">
                          Package Sub-rows (shared Unit / Qty / Rate)
                        </span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(idx, {
                                subItems: [
                                  ...(it.subItems || []),
                                  { desc: "", spec: "" },
                                ],
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-orange-400 text-[10px] font-bold text-navy-950 cursor-pointer"
                          >
                            + Add Sub-row
                          </button>
                        )}
                      </div>
                      {it.subItems.map((sub, sIdx) => (
                        <div
                          key={sIdx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 bg-white border border-slate-200 rounded-lg p-2"
                        >
                          <input
                            type="text"
                            disabled={!canEdit}
                            placeholder="Description"
                            value={sub.desc}
                            onChange={(e) => {
                              const next = [...(it.subItems || [])];
                              next[sIdx] = { ...next[sIdx], desc: e.target.value };
                              updateItem(idx, { subItems: next });
                            }}
                            className="sm:col-span-4 border border-slate-200 focus:border-orange-500 rounded px-2 py-1 text-xs font-semibold text-navy-950 outline-none"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            placeholder="Specification"
                            value={sub.spec}
                            onChange={(e) => {
                              const next = [...(it.subItems || [])];
                              next[sIdx] = { ...next[sIdx], spec: e.target.value };
                              updateItem(idx, { subItems: next });
                            }}
                            className="sm:col-span-7 border border-slate-200 focus:border-orange-500 rounded px-2 py-1 text-xs text-navy-950 outline-none"
                          />
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = (it.subItems || []).filter(
                                  (_, i) => i !== sIdx
                                );
                                updateItem(idx, {
                                  subItems: next.length > 0 ? next : undefined,
                                });
                              }}
                              className="sm:col-span-1 text-rose-500 hover:text-rose-700 font-bold text-xs cursor-pointer"
                              title="Remove sub-row"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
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
                  )}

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
          ref={previewRef}
          className={`cinors-print-root overflow-x-hidden ${
            mobileView === "editor" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Page 1: Cover Letter */}
          {renderPageFrame(
            "p1",
            1,
            <div className="flex flex-col gap-[22px]">
              <div className="flex flex-row justify-between gap-6 bg-[#F5F6F8] px-[22px] py-[18px]">
                <div className="flex flex-col gap-0.5">
                  <div className="text-[12px] font-bold tracking-[2px] text-[#9A4E00]">
                    CLIENT DETAILS
                  </div>
                  <div className="text-[17px] font-bold text-[#0A1624]">
                    {state.cName || "[Client name]"}
                  </div>
                  <div>{state.cSite || "[Place / Site address]"}</div>
                  <div>{state.cPhone || "[Client phone]"}</div>
                  {state.cEmail && <div>{state.cEmail}</div>}
                </div>
                <div className="flex flex-col gap-1 text-right shrink-0">
                  <div>
                    <span className="text-[#55606E]">Date </span>
                    <span className="font-semibold">
                      {formattedDate || "[DD-MMM-YYYY]"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#55606E]">Ref. code </span>
                    <span className="font-semibold">{state.qNo}</span>
                  </div>
                  <div>
                    <span className="text-[#55606E]">Valid for </span>
                    <span className="font-semibold">{state.qValid} days</span>
                  </div>
                </div>
              </div>

              <h1 className="m-0 text-[16px] leading-[1.5] font-bold text-[#0A1624]">
                Subject: {state.subject}
              </h1>

              <div className="flex flex-col gap-[14px]">
                <div>Dear Sir/Madam,</div>
                {String(state.letter || "")
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .map((p, idx) => (
                    <div key={idx}>{renderBoldText(p)}</div>
                  ))}
              </div>

              <div className="cinors-sign-block flex flex-col gap-0.5 mt-[14px]">
                <div>Best regards,</div>
                <div className="h-[48px]" />
                <div className="font-bold text-[#0A1624]">
                  {state.signName || "[Authorised signatory name]"}
                </div>
                <div>
                  {state.signTitle || "[Designation]"},{" "}
                  {state.company || "CINORS Structures"}
                </div>
                {(state.signMobile || state.phone) && (
                  <div>{state.signMobile || state.phone}</div>
                )}
              </div>
            </div>
          )}

          {/* Page 2: Cost Estimation */}
          {renderPageFrame(
            "p2",
            2,
            <div className="flex flex-col gap-[14px]">
              <div className="flex flex-col gap-0.5">
                <h1 className="m-0 text-[18px] font-bold tracking-[1px] text-[#0A1624]">
                  DETAILED COST ESTIMATION
                </h1>
                <div className="text-[12px]">
                  Area: {state.qTitle || "[Area name, e.g. Skylight Lobby]"}
                </div>
              </div>

              <table className="w-full border-separate border-spacing-0 text-[12px] leading-[1.5]">
                <thead>
                  <tr>
                    <th className="w-[5%] text-left bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Sl
                    </th>
                    <th className="w-[20%] text-left bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Description
                    </th>
                    <th className="w-[31%] text-left bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Specification
                    </th>
                    <th className="w-[8%] text-left bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Unit
                    </th>
                    <th className="w-[8%] text-right bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Qty
                    </th>
                    <th className="w-[12%] text-right bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Rate (₹)
                    </th>
                    <th className="w-[16%] text-right bg-[#0A1624] text-white border-b-[3px] border-[#FF9322] px-[6px] py-[10px] font-semibold">
                      Amount (₹)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    let slCounter = 1;
                    return state.items.flatMap((it, idx) => {
                      const amount =
                        (Number(it.qty) || 0) * (Number(it.rate) || 0);
                      if (it.subItems && it.subItems.length > 0) {
                        const rowSpan = it.subItems.length;
                        return it.subItems.map((sub, sIdx) => {
                          const sl = slCounter++;
                          return (
                            <tr key={`${idx}-${sIdx}`}>
                              <td className="border-b border-r border-l border-[#C9CED6] px-[6px] py-[11px] align-top">
                                {sl}
                              </td>
                              <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top font-semibold">
                                {sub.desc || "[Item]"}
                              </td>
                              <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top">
                                {sub.spec || "[Specification]"}
                              </td>
                              {sIdx === 0 && (
                                <>
                                  <td
                                    rowSpan={rowSpan}
                                    className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-middle text-center"
                                  >
                                    {it.unit}
                                  </td>
                                  <td
                                    rowSpan={rowSpan}
                                    className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-middle text-center whitespace-nowrap"
                                  >
                                    {formatInr(it.qty)}
                                  </td>
                                  <td
                                    rowSpan={rowSpan}
                                    className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-middle text-center whitespace-nowrap"
                                  >
                                    {formatInr(it.rate)}
                                  </td>
                                  <td
                                    rowSpan={rowSpan}
                                    className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-middle text-center whitespace-nowrap"
                                  >
                                    {formatInr(amount)}
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        });
                      }
                      const sl = slCounter++;
                      const specLines = parseLines(it.spec);
                      return [
                        <tr key={idx}>
                          <td className="border-b border-r border-l border-[#C9CED6] px-[6px] py-[11px] align-top">
                            {sl}
                          </td>
                          <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top font-semibold">
                            {it.desc}
                          </td>
                          <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top">
                            {specLines.length <= 1 ? (
                              <span>{specLines[0] || "—"}</span>
                            ) : (
                              <ul className="m-0 list-disc pl-4 space-y-0.5">
                                {specLines.map((line, lIdx) => (
                                  <li key={lIdx}>{line}</li>
                                ))}
                              </ul>
                            )}
                          </td>
                          <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top">
                            {it.unit}
                          </td>
                          <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top text-right whitespace-nowrap">
                            {formatInr(it.qty)}
                          </td>
                          <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top text-right whitespace-nowrap">
                            {formatInr(it.rate)}
                          </td>
                          <td className="border-b border-r border-[#C9CED6] px-[6px] py-[11px] align-top text-right whitespace-nowrap">
                            {formatInr(amount)}
                          </td>
                        </tr>,
                      ];
                    });
                  })()}
                </tbody>
              </table>

              <div className="self-end w-[320px] flex flex-col text-[13px]">
                <div className="flex justify-between px-3 py-2">
                  <span>Total amount</span>
                  <span className="font-semibold">₹ {formatInr(totals.sub)}</span>
                </div>
                <div className="flex justify-between px-3 py-2 border-t border-[#C9CED6]">
                  <span>GST @ {state.gst}%</span>
                  <span className="font-semibold">
                    ₹ {formatInr(totals.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between p-3 bg-[#FF9322] text-[#0A1624] text-[15px] font-bold">
                  <span>Grand total</span>
                  <span>₹ {formatInr(totals.total)}</span>
                </div>
              </div>

              <div className="text-[12px]">
                Amount in words: Rupees {amountInWords(totals.total)} only
              </div>
              <div className="bg-[#F5F6F8] px-[14px] py-[10px] text-[12px]">
                <span className="font-bold">Note: </span>Scaffolding is in the
                client&apos;s scope. Final billing is based on actual site
                measurements.
              </div>
            </div>,
            "px-[40px]"
          )}

          {/* Page 3 (optional): Material Specification & Design Criteria */}
          {hasSpecPage &&
            renderPageFrame(
              "p2b",
              3,
              <>
                {state.matRows.length > 0 && (
                  <>
                    <div className="text-[12px] font-bold tracking-[2px] text-[#9A4E00] mb-2">
                      TECHNICAL SCHEDULE
                    </div>
                    <h3 className="mb-3 text-[12px] font-bold bg-[#0A1624] text-white px-3 py-2">
                      MATERIAL SPECIFICATION
                    </h3>
                    <table className="w-full border-collapse mb-5 text-[12px]">
                      <thead>
                        <tr className="bg-[#13244a] text-white text-[11px]">
                          <th className="text-left px-2.5 py-2">Component</th>
                          <th className="text-left px-2.5 py-2">
                            Size / specification
                          </th>
                          <th className="text-left px-2.5 py-2">Make / brand</th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.matRows.map((r, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-slate-200 align-top"
                          >
                            <td className="px-2.5 py-2 font-bold">
                              {r.component}
                            </td>
                            <td className="px-2.5 py-2">{r.specification}</td>
                            <td className="px-2.5 py-2 font-medium text-[#0A1624]">
                              {r.make}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}

                {critRows.length > 0 && (
                  <>
                    <h3 className="mt-4 mb-3 text-[12px] font-bold bg-[#0A1624] text-white px-3 py-2">
                      DESIGN CRITERIA
                    </h3>
                    <table className="w-full border-collapse text-[12px]">
                      <tbody>
                        {critRows.map((r, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-slate-200 align-top"
                          >
                            <td className="w-[34%] bg-[#F5F6F8] font-semibold text-[#0A1624] px-2.5 py-2">
                              {r[0]}
                            </td>
                            <td className="px-2.5 py-2">{r[1] || ""}</td>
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
            hasSpecPage ? 4 : 3,
            <div className="flex flex-col gap-5">
              {schedRows.length > 0 && (
                <div className="flex flex-col gap-[14px] text-[14px]">
                  <h1 className="m-0 flex items-center gap-3 text-[16px] font-bold text-[#0A1624]">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      aria-hidden="true"
                    >
                      <path d="M1 1 L13 7 L1 13 L5 7 Z" fill="#FF9322" />
                    </svg>
                    <span>Payment Schedule:</span>
                  </h1>
                  <div className="flex flex-col gap-[14px] pl-[26px]">
                    {schedRows.map((r, sIdx) => (
                      <div key={sIdx}>
                        <b>{r[0]}</b> – {r[1] || ""}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <h2 className="m-0 text-[16px] font-bold tracking-[1px] text-[#0A1624]">
                  TERMS AND CONDITIONS
                </h2>
                <ul className="m-0 pl-[18px] list-disc flex flex-col gap-1 text-[12px] leading-[1.6]">
                  {termsList
                    .filter(([label]) => label.trim() !== "Payment Schedule")
                    .map(([label, text], idx) => (
                      <li key={idx}>
                        {label && (
                          <b>{renderBoldText(substituteTokens(label))}: </b>
                        )}
                        {renderBoldText(substituteTokens(text))}
                      </li>
                    ))}
                </ul>
              </div>

              {validityLines.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <h2 className="m-0 text-[16px] font-bold tracking-[1px] text-[#0A1624]">
                    PROPOSAL VALIDITY
                  </h2>
                  <div className="text-[12px] leading-[1.6] space-y-1">
                    {validityLines.map((line, idx) => (
                      <div key={idx}>
                        {renderBoldText(substituteTokens(line))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#0A1624] text-white px-5 py-4 flex flex-col gap-2 text-[12px]">
                <h2 className="m-0 text-[14px] font-bold tracking-[1px] text-[#FF9322]">
                  BANK ACCOUNT DETAILS
                </h2>
                <div className="grid grid-cols-2 gap-x-5 gap-y-1">
                  <div>Bank: {state.bName || "[Bank name]"}</div>
                  <div>Account holder: {state.bHolder || "[Name]"}</div>
                  <div>Account no.: {state.bAcc || "[Number]"}</div>
                  <div>IFSC: {state.bIfsc || "[Code]"}</div>
                  <div>Branch: {state.bBranch || "[Branch]"}</div>
                  <div>GSTIN: {state.bGstin || "[GSTIN]"}</div>
                </div>
              </div>

              <div className="cinors-sign-block grid grid-cols-2 gap-[56px] mt-2 text-[12px]">
                <div className="flex flex-col">
                  <div className="font-bold">
                    For {state.company || "CINORS Structures"}
                  </div>
                  <div className="h-[60px] border-b border-[#0A1624]" />
                  <div className="pt-1.5">
                    {state.signName || "[Name]"},{" "}
                    {state.signTitle || "[Designation]"}
                    <br />
                    {state.signMobile || state.phone || "[Mobile number]"}
                  </div>
                </div>
                <div className="flex flex-col">
                  <div className="font-bold">Accepted by client</div>
                  <div className="h-[60px] border-b border-[#0A1624]" />
                  <div className="pt-1.5">
                    Name and signature
                    <br />
                    Date
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Optional Split Page */}
          {state.incSplit &&
            renderPageFrame(
              "pSplit",
              totalPages,
              <>
                <h3 className="mb-3 text-[12px] font-bold bg-[#0A1624] text-white px-3 py-2">
                  INVOICE GST PAYMENT SPLIT DETAILS
                </h3>
                <table className="w-full border-collapse mb-6 text-[12px]">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#F5F6F8] font-semibold text-[#0A1624] px-2.5 py-2">
                        Total
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        ₹ {formatInr(splitInvoiceBase)}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#F5F6F8] font-semibold text-[#0A1624] px-2.5 py-2">
                        GST {state.gst}%
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        ₹ {formatInr(splitInvoiceGst)}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#F5F6F8] font-semibold text-[#0A1624] px-2.5 py-2">
                        Grand total
                      </td>
                      <td className="px-2.5 py-2 text-right font-bold">
                        ₹ {formatInr(splitInvoiceBase + splitInvoiceGst)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <h3 className="mb-3 text-[12px] font-bold bg-[#0A1624] text-white px-3 py-2">
                  LABOUR PAYMENT SPLIT DETAILS
                </h3>
                <table className="w-full border-collapse text-[12px]">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="w-[38%] bg-[#F5F6F8] font-semibold text-[#0A1624] px-2.5 py-2">
                        Total
                      </td>
                      <td className="px-2.5 py-2 text-right font-bold">
                        ₹ {formatInr(splitLabour)}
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
