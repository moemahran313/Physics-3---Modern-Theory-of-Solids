import React, { useState, useRef, useEffect } from "react";
import { NavMode } from "../types";
import {
  GLOBAL_FORMULAS_MASTER,
  VIDEO_THEATER_LECTURES,
  SHEET_1_MASTERCLASS,
  SHEET_2_MASTERCLASS,
  SHEET_3_MASTERCLASS,
  SHEET_4_MASTERCLASS,
} from "../lib/reflibData";
import {
  Search,
  Menu,
  Hash,
  FileText,
  Tv,
  FileSpreadsheet,
  X,
  ChevronRight,
  BookOpen,
  Atom,
  Calculator,
} from "lucide-react";
import { PWAInstallButton } from "./PWAInstallButton";

interface HeaderProps {
  currentTab: NavMode;
  onSelectTab: (tab: NavMode, focusItemId?: string) => void;
  onOpenConstants: () => void;
  onOpenCalculator?: () => void;
  collapsedSidebar: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenConstants,
  onOpenCalculator,
  onToggleSidebar,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchActive, setIsMobileSearchActive] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handlePointerDownOutside = (event: MouseEvent | TouchEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
        setIsMobileSearchActive(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setIsMobileSearchActive(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDownOutside);
    document.addEventListener("touchstart", handlePointerDownOutside, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDownOutside);
      document.removeEventListener("touchstart", handlePointerDownOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isMobileSearchActive && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [isMobileSearchActive]);

  // Global Instant Search Index
  const query = searchQuery.trim().toLowerCase();
  const hasQuery = query.length > 0;

  const allProblems = [
    ...SHEET_1_MASTERCLASS.solvedProblems.map((p) => ({ ...p, sheetNav: "sheet-1" as NavMode })),
    ...SHEET_2_MASTERCLASS.solvedProblems.map((p) => ({ ...p, sheetNav: "sheet-2" as NavMode })),
    ...SHEET_3_MASTERCLASS.solvedProblems.map((p) => ({ ...p, sheetNav: "sheet-3" as NavMode })),
    ...SHEET_4_MASTERCLASS.solvedProblems.map((p) => ({ ...p, sheetNav: "sheet-4" as NavMode })),
  ];

  const allTheory = [
    ...SHEET_1_MASTERCLASS.theoryParts.map((t) => ({ ...t, sheetNav: "sheet-1" as NavMode })),
    ...SHEET_2_MASTERCLASS.theoryParts.map((t) => ({ ...t, sheetNav: "sheet-2" as NavMode })),
    ...SHEET_3_MASTERCLASS.theoryParts.map((t) => ({ ...t, sheetNav: "sheet-3" as NavMode })),
    ...SHEET_4_MASTERCLASS.theoryParts.map((t) => ({ ...t, sheetNav: "sheet-4" as NavMode })),
  ];

  const matchedProblems = hasQuery
    ? allProblems
        .filter(
          (p) =>
            p.title.toLowerCase().includes(query) ||
            p.statement.toLowerCase().includes(query) ||
            p.officialSolution.governingFormula.toLowerCase().includes(query)
        )
        .slice(0, 4)
    : [];

  const matchedTheory = hasQuery
    ? allTheory
        .filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            t.statement.toLowerCase().includes(query) ||
            t.keyFormulas.some((f) => f.toLowerCase().includes(query))
        )
        .slice(0, 3)
    : [];

  const matchedFormulas = hasQuery
    ? GLOBAL_FORMULAS_MASTER.filter(
        (f) =>
          f.name.toLowerCase().includes(query) ||
          f.notes.toLowerCase().includes(query) ||
          f.latex.toLowerCase().includes(query) ||
          f.variables.toLowerCase().includes(query)
      ).slice(0, 4)
    : [];

  const matchedVideos = hasQuery
    ? VIDEO_THEATER_LECTURES.filter(
        (v) =>
          v.title.toLowerCase().includes(query) ||
          v.chapter.toLowerCase().includes(query) ||
          v.topicsCovered.some((t) => t.toLowerCase().includes(query))
      ).slice(0, 3)
    : [];

  const totalResults =
    matchedProblems.length +
    matchedTheory.length +
    matchedFormulas.length +
    matchedVideos.length;

  const getBreadcrumb = (tab: NavMode): string => {
    switch (tab) {
      case "sheet-1":
        return "Tutorial Sheets / Sheet 1: Quantum & Thermal";
      case "sheet-2":
        return "Tutorial Sheets / Sheet 2: Wave Mechanics";
      case "sheet-3":
        return "Tutorial Sheets / Sheet 3: Atomic Physics";
      case "sheet-4":
        return "Tutorial Sheets / Sheet 4: Special Relativity";
      case "chapter-exam":
        return "Exams & Study / Chapter Exams & Mocks";
      case "global-equations":
        return "Exams & Study / Equations & Constants";
      case "flashcards":
        return "Exams & Study / Study Recall";
      case "visualizer":
        return "Lab & Resources / Interactive Physics Lab";
      case "videos":
        return "Lab & Resources / Lecture Theater";
      case "official-docs":
        return "Lab & Resources / Past Official Papers";
      case "terminal":
        return "Lab & Resources / AI Physics Tutor";
      case "prompts":
        return "Developer / Prompt Studio";
    }
  };

  const getMobileTitle = (tab: NavMode): string => {
    switch (tab) {
      case "sheet-1":
        return "Sheet 1 · Quantum";
      case "sheet-2":
        return "Sheet 2 · Waves";
      case "sheet-3":
        return "Sheet 3 · Atomic";
      case "sheet-4":
        return "Sheet 4 · Relativity";
      case "chapter-exam":
        return "Exams & Mocks";
      case "global-equations":
        return "Equations";
      case "flashcards":
        return "Study Recall";
      case "visualizer":
        return "Physics Lab";
      case "videos":
        return "Lectures";
      case "official-docs":
        return "Past Papers";
      case "terminal":
        return "AI Tutor";
      case "prompts":
        return "Prompt Studio";
    }
  };

  const getSheetBadge = (sheetNav: NavMode): string => {
    switch (sheetNav) {
      case "sheet-1":
        return "Sheet 1";
      case "sheet-2":
        return "Sheet 2";
      case "sheet-3":
        return "Sheet 3";
      case "sheet-4":
        return "Sheet 4";
      default:
        return "RefLib";
    }
  };

  const formatSearchPreview = (text: string): string =>
    text
      .replace(/\$\$/g, "")
      .replace(/\$/g, "")
      .replace(/\\text\{([^}]*)\}/g, "$1")
      .replace(/\\([a-zA-Z]+)/g, "$1")
      .replace(/\s+/g, " ")
      .trim();

  const handleSelectResult = (targetTab: NavMode, focusItemId?: string) => {
    onSelectTab(targetTab, focusItemId);
    setIsSearchOpen(false);
    setIsMobileSearchActive(false);
    setSearchQuery("");
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800"
    >
      {/* Primary Header Row */}
      <div className="px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Menu Toggle & Current View Title / Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 sm:p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 shrink-0"
            title="Toggle Navigation Menu"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Concise active view title on mobile (<640px) */}
          <div className="flex sm:hidden items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <Atom className="w-3.5 h-3.5 text-cyan-300" />
            </div>
            <span className="font-bold text-sm tracking-tight text-white truncate">
              {getMobileTitle(currentTab)}
            </span>
          </div>

          {/* Breadcrumb on tablet/desktop */}
          <div className="hidden sm:block min-w-0 max-w-[220px] md:max-w-[280px] lg:max-w-[340px]">
            <span className="text-xs font-mono text-slate-300 truncate block">
              {getBreadcrumb(currentTab)}
            </span>
          </div>
        </div>

        {/* Center: Global Instant Search Bar (Desktop 1024px+) */}
        <div className="hidden lg:block relative flex-1 max-w-md xl:max-w-xl mx-3 min-w-[200px]">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Search formulas, sheet problems, proofs, lectures..."
              className="w-full min-h-[44px] pl-9 pr-12 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setIsSearchOpen(false);
                }}
                className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Instant Search Results Dropdown (Desktop) */}
          {isSearchOpen && hasQuery && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[75vh] overflow-y-auto backdrop-blur-md divide-y divide-slate-800/80">
              <div className="px-4 py-2.5 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
                <span>
                  Results for &quot;<strong className="text-white">{searchQuery}</strong>&quot;
                </span>
                <span className="font-mono tabular-nums text-indigo-400">{totalResults} matches</span>
              </div>

              {totalResults === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No matching formulas or sheet problems found. Try &quot;blackbody&quot;, &quot;Compton&quot;, &quot;Schrödinger&quot;, or &quot;Bohr&quot;.
                </div>
              ) : (
                <div className="p-2 space-y-3">
                  {/* Sheet Problems */}
                  {matchedProblems.length > 0 && (
                    <div className="space-y-1">
                      <span className="px-3 text-xs font-bold text-cyan-400 uppercase font-mono block">
                        Solved Sheet Problems ({matchedProblems.length})
                      </span>
                      {matchedProblems.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectResult(p.sheetNav, p.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800/60 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-3 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white truncate">{p.title}</span>
                                <span className="text-xs font-mono text-cyan-300 shrink-0">
                                  {getSheetBadge(p.sheetNav)}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 truncate block mt-0.5">
                                {formatSearchPreview(p.statement)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Theory & Derivations */}
                  {matchedTheory.length > 0 && (
                    <div className="space-y-1">
                      <span className="px-3 text-xs font-bold text-indigo-400 uppercase font-mono block">
                        Theory &amp; Derivations ({matchedTheory.length})
                      </span>
                      {matchedTheory.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectResult(t.sheetNav, t.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800/60 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-3 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white truncate">{t.title}</span>
                                <span className="text-xs font-mono text-indigo-300 shrink-0">
                                  {getSheetBadge(t.sheetNav)}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 truncate block mt-0.5">
                                {formatSearchPreview(t.statement)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Formulas Cheatsheet */}
                  {matchedFormulas.length > 0 && (
                    <div className="space-y-1">
                      <span className="px-3 text-xs font-bold text-emerald-400 uppercase font-mono block">
                        Global Formulas ({matchedFormulas.length})
                      </span>
                      {matchedFormulas.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleSelectResult("global-equations", f.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800/60 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-3 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white truncate">{f.name}</span>
                                <span className="text-xs font-mono text-emerald-300 shrink-0">
                                  {f.chapterId.toUpperCase()}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 truncate block font-mono mt-0.5">
                                {f.latex}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Video Lectures */}
                  {matchedVideos.length > 0 && (
                    <div className="space-y-1">
                      <span className="px-3 text-xs font-bold text-red-400 uppercase font-mono block">
                        Video Lectures ({matchedVideos.length})
                      </span>
                      {matchedVideos.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectResult("videos", v.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800/60 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-3 text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <Tv className="w-4 h-4 text-red-400 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <span className="font-semibold text-white block truncate">{v.title}</span>
                              <span className="text-xs text-slate-400 truncate block mt-0.5">
                                {v.chapter} • {v.duration}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons (Max 3 clean controls on mobile: Search, Calculator, Constants) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mobile & Tablet Search Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMobileSearchActive((prev) => !prev)}
            className={`lg:hidden p-2 sm:p-2.5 rounded-xl border transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isMobileSearchActive
                ? "bg-slate-800 text-white border-slate-700"
                : "bg-slate-900 border-slate-800 text-slate-300 active:bg-slate-800"
            }`}
            title="Search RefLib"
            aria-label={isMobileSearchActive ? "Close search bar" : "Open search bar"}
            aria-expanded={isMobileSearchActive}
          >
            <Search className="w-4 h-4" />
          </button>

          {/* PWA Install Button (Tablet/Desktop only to keep mobile header uncluttered) */}
          <div className="hidden sm:flex">
            <PWAInstallButton variant="header" />
          </div>

          {/* Scientific Calculator Modal Button */}
          {onOpenCalculator && (
            <button
              type="button"
              onClick={onOpenCalculator}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 hover:text-cyan-300 transition-colors min-h-[44px] min-w-[44px] justify-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 shadow-sm"
              title="Quantum Scientific Calculator"
              aria-label="Quantum Scientific Calculator"
            >
              <Calculator className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="hidden xl:inline">Calculator</span>
            </button>
          )}

          {/* Constants Modal Button */}
          <button
            type="button"
            onClick={onOpenConstants}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 hover:text-indigo-300 transition-colors min-h-[44px] min-w-[44px] justify-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            title="Physical Constants Reference"
            aria-label="Physical Constants Reference"
          >
            <Hash className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="hidden xl:inline">Constants</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Input for Mobile Phones & Tablets */}
      {isMobileSearchActive && (
        <div className="lg:hidden px-3 pb-3 pt-2 border-t border-slate-800/80 bg-slate-950 transition-all">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              ref={mobileInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search formulas, sheet problems, lectures..."
              className="w-full min-h-[44px] pl-10 pr-12 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-base sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 font-sans"
            />
            <button
              type="button"
              onClick={() => {
                if (searchQuery) {
                  setSearchQuery("");
                } else {
                  setIsMobileSearchActive(false);
                }
              }}
              className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              aria-label="Clear or close search"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Instant Results Card */}
          {hasQuery && (
            <div className="mt-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl max-h-[60vh] overflow-y-auto divide-y divide-slate-800">
              <div className="px-3 py-2.5 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span className="truncate mr-2">RESULTS FOR &quot;{searchQuery}&quot;</span>
                <span className="text-indigo-400 tabular-nums shrink-0">{totalResults} MATCHES</span>
              </div>

              {totalResults === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching items found.
                </div>
              ) : (
                <div className="p-1.5 space-y-2">
                  {matchedProblems.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="px-2.5 py-1 text-xs font-bold text-cyan-400 uppercase font-mono block">
                        Solved Sheet Problems ({matchedProblems.length})
                      </span>
                      {matchedProblems.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectResult(p.sheetNav, p.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white truncate">{p.title}</span>
                              <span className="text-xs font-mono text-cyan-300 shrink-0">
                                {getSheetBadge(p.sheetNav)}
                              </span>
                            </div>
                            <span className="text-xs text-slate-400 truncate block mt-0.5">
                              {formatSearchPreview(p.statement)}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedTheory.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="px-2.5 py-1 text-xs font-bold text-indigo-400 uppercase font-mono block">
                        Theory &amp; Derivations ({matchedTheory.length})
                      </span>
                      {matchedTheory.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectResult(t.sheetNav, t.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white truncate">{t.title}</span>
                              <span className="text-xs font-mono text-indigo-300 shrink-0">
                                {getSheetBadge(t.sheetNav)}
                              </span>
                            </div>
                            <span className="text-xs text-slate-400 truncate block mt-0.5">
                              {formatSearchPreview(t.statement)}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedFormulas.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="px-2.5 py-1 text-xs font-bold text-emerald-400 uppercase font-mono block">
                        Global Formulas ({matchedFormulas.length})
                      </span>
                      {matchedFormulas.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleSelectResult("global-equations", f.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white truncate">{f.name}</span>
                              <span className="text-xs font-mono text-emerald-300 shrink-0">
                                {f.chapterId.toUpperCase()}
                              </span>
                            </div>
                            <span className="text-xs text-slate-400 font-mono truncate block mt-0.5">
                              {f.latex}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedVideos.length > 0 && (
                    <div className="space-y-0.5">
                      <span className="px-2.5 py-1 text-xs font-bold text-red-400 uppercase font-mono block">
                        Video Lectures ({matchedVideos.length})
                      </span>
                      {matchedVideos.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectResult("videos", v.id)}
                          className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-800 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-white block truncate">{v.title}</span>
                            <span className="text-xs text-slate-400 truncate block mt-0.5">
                              {v.chapter} • {v.duration}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
