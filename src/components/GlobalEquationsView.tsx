import React, { useState, useEffect } from "react";
import { GLOBAL_FORMULAS_MASTER } from "../lib/reflibData";
import { ChapterId } from "../types";
import { MathView } from "./LaTeXRenderer";
import { 
  FileSpreadsheet, 
  Search, 
  Copy, 
  Check,
  Printer,
  X
} from "lucide-react";

interface GlobalEquationsViewProps {
  onOpenConstants: () => void;
  focusItemId?: string | null;
}

export const GlobalEquationsView: React.FC<GlobalEquationsViewProps> = ({
  onOpenConstants,
  focusItemId,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusItemId) return;
    const exists = GLOBAL_FORMULAS_MASTER.some((f) => f.id === focusItemId);
    if (!exists) return;

    setSelectedChapter("All");
    setSearchQuery("");
    setHighlightedId(focusItemId);

    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(focusItemId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);

    const clearTimer = window.setTimeout(() => {
      setHighlightedId((curr) => (curr === focusItemId ? null : curr));
    }, 2400);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusItemId]);

  const chapters = [
    { label: "All", id: "All" },
    { label: "Ch. 1: Radiation", id: "ch1" },
    { label: "Ch. 2: Wave Mech", id: "ch2" },
    { label: "Ch. 3: Atomic", id: "ch3" },
    { label: "Ch. 4: Relativity", id: "ch4" },
  ];

  const getChapterName = (id: ChapterId) => {
    switch (id) {
      case "ch1": return "Chapter 1: Thermal Radiation";
      case "ch2": return "Chapter 2: Wave Mechanics";
      case "ch3": return "Chapter 3: Atomic & X-Rays";
      case "ch4": return "Chapter 4: Special Relativity";
      default: return id;
    }
  };

  const filteredFormulas = GLOBAL_FORMULAS_MASTER.filter(item => {
    const matchesChapter = selectedChapter === "All" || item.chapterId === selectedChapter;
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      item.name.toLowerCase().includes(q) ||
      item.latex.toLowerCase().includes(q) ||
      item.variables.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q);
    return matchesChapter && matchesSearch;
  });

  const handleCopy = (latex: string, id: string) => {
    navigator.clipboard.writeText(latex);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Editorial Publication Masthead (Print / PDF Only) */}
      <div className="hidden print:block print-sheet-banner">
        <div className="flex items-center justify-between text-[7.5pt] font-mono font-semibold uppercase tracking-[0.14em] text-slate-600 mb-1.5">
          <span>Modern Academy for Engineering &amp; Technology</span>
          <span>ELCn114 · Master Formula Compendium</span>
        </div>
        <h1 className="font-editorial font-bold text-black mt-0 mb-1">
          Authoritative Physics III Equations Sheet
        </h1>
        <p className="font-editorial italic text-[10.5pt] text-slate-700 leading-snug mb-3">
          Complete mathematical reference, SI units, and variable definitions across Chapters 1–4.
        </p>
        <div className="grid grid-cols-3 gap-4 border-t border-slate-300 pt-2 text-[8.5pt]">
          <div>
            <div className="font-mono text-[7pt] uppercase tracking-[0.1em] text-slate-500">
              Course Code
            </div>
            <div className="font-semibold text-slate-900 mt-0.5">
              ELCn114 · Physics III
            </div>
          </div>
          <div>
            <div className="font-mono text-[7pt] uppercase tracking-[0.1em] text-slate-500">
              Active Filter
            </div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {selectedChapter === "All" ? "All Chapters (1–4)" : getChapterName(selectedChapter as ChapterId)}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[7pt] uppercase tracking-[0.1em] text-slate-500">
              Formula Count
            </div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5">
              {filteredFormulas.length} Equations
            </div>
          </div>
        </div>
      </div>

      {/* Top Header */}
      <div className="print:hidden sm:p-6 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 pb-4 border-b border-slate-800/80 sm:border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Global Equations</span>
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="tabular-nums">{GLOBAL_FORMULAS_MASTER.length} Formulas</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Authoritative Equations Cheatsheet
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Formulas, shortcuts, SI units, and variable definitions for Modern Academy ELCn114.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto lg:shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            title="Print Formula Sheet / PDF"
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-300 text-xs font-medium transition-colors min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Sheet</span>
          </button>
          <button
            type="button"
            onClick={onOpenConstants}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            View Constants
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3 print:hidden">
        {/* Chapter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto min-w-0 max-w-full pb-1 lg:pb-0 scrollbar-none">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChapter(ch.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                selectedChapter === ch.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900/70 text-slate-400 hover:text-slate-200 border border-slate-800/80"
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search equations, symbols, units..."
            aria-label="Search equations, symbols, and units"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] pl-9 pr-11 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-xl active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Equation Cards Grid */}
      {filteredFormulas.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-0 sm:gap-4 divide-y divide-slate-800/70 sm:divide-y-0 print:block print:space-y-3 print:divide-y-0">
          {filteredFormulas.map((eq) => (
            <div
              key={eq.id}
              id={eq.id}
              className={`print-card print-avoid-break min-w-0 scroll-mt-20 py-4 sm:p-5 sm:rounded-2xl sm:bg-slate-900/70 sm:border transition-colors flex flex-col justify-between space-y-3.5 ${
                highlightedId === eq.id
                  ? "sm:border-emerald-400 ring-2 ring-emerald-500/40"
                  : "sm:border-slate-800/80 sm:hover:border-slate-700"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider block truncate">
                      {getChapterName(eq.chapterId)}
                    </span>
                    <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight mt-0.5">
                      {eq.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(eq.latex, eq.id)}
                    className="print:hidden p-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors border border-slate-800/80 shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    title="Copy LaTeX formula"
                    aria-label={`Copy LaTeX formula for ${eq.name}`}
                  >
                    {copiedId === eq.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Elevated Math Inset */}
                <div className="mt-3 px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800/60 overflow-x-auto print:overflow-visible max-w-full flex items-center justify-center">
                  <MathView math={eq.latex} displayMode={true} />
                </div>
              </div>

              {/* Variable Definitions & Notes (Unboxed with hairline divider) */}
              <div className="space-y-2 pt-3 border-t border-slate-800/70 text-sm min-w-0">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase font-mono block">
                    Variables &amp; SI Units ({eq.typicalUnits}):
                  </span>
                  <p className="text-sm font-mono text-indigo-300 leading-relaxed break-words">
                    {eq.variables}
                  </p>
                </div>

                {eq.notes && (
                  <div className="text-sm text-slate-300 leading-relaxed pt-1 border-t border-slate-800/40">
                    {eq.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-8 text-center space-y-3 print:hidden">
          <p className="text-sm sm:text-base text-slate-300">
            No equations found matching{" "}
            {searchQuery ? (
              <>
                &ldquo;<strong className="text-white">{searchQuery}</strong>&rdquo;
              </>
            ) : (
              "the selected chapter filter"
            )}
            .
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedChapter("All");
              setSearchQuery("");
            }}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
