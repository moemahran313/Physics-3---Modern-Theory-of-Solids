import React, { useState, useEffect } from "react";
import { MasterclassSheet, MasterclassProblem, MasterclassTheoryItem } from "../types";
import { MathView, FormattedContent } from "./LaTeXRenderer";
import { 
  BookOpen, 
  AlertTriangle, 
  Search, 
  Copy, 
  Check, 
  CheckCircle2,
  ChevronDown, 
  ChevronUp,
  ChevronRight,
  FileCheck2,
  Bookmark,
  Sparkles,
  Printer,
  ShieldCheck,
  Eye,
  EyeOff,
  X
} from "lucide-react";
import { ChapterId } from "../types";
import { ChapterExamArena } from "./ChapterExamArena";
import { CHAPTER_EXAM_QUESTIONS } from "../lib/chapterExamEngineData";
import { MobileStepSolver, AIStepAnalysisResult } from "./MobileStepSolver";

export type SheetPrintMode = "full-answers" | "problems-answers" | "worksheet" | "open-only";

interface SheetsMasterclassViewProps {
  sheet: MasterclassSheet;
  focusItemId?: string | null;
  onOpenConstants: () => void;
  onOpenCalculator?: () => void;
  onOpenExamTrainer?: () => void;
  onOpenChapterExam?: (chapterId: ChapterId) => void;
}

export const SheetsMasterclassView: React.FC<SheetsMasterclassViewProps> = ({
  sheet,
  focusItemId,
  onOpenConstants,
  onOpenCalculator,
  onOpenExamTrainer,
  onOpenChapterExam,
}) => {
  const [activeSection, setActiveSection] = useState<"all" | "theory" | "problems" | "exam">("all");
  const chapterExamCount = CHAPTER_EXAM_QUESTIONS.filter(q => q.chapterId === `ch${sheet.number}`).length;
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedProblems, setExpandedProblems] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState<boolean>(true);
  const [printMode, setPrintMode] = useState<SheetPrintMode>("full-answers");

  useEffect(() => {
    if (!focusItemId) return;
    const isTheory = sheet.theoryParts.some((t) => t.id === focusItemId);
    const isProblem = sheet.solvedProblems.some((p) => p.id === focusItemId);
    if (!isTheory && !isProblem) return;

    setSearchQuery("");
    if (isTheory && activeSection !== "all" && activeSection !== "theory") {
      setActiveSection("all");
    } else if (isProblem && activeSection !== "all" && activeSection !== "problems") {
      setActiveSection("all");
    }

    if (isProblem) {
      setExpandedProblems((prev) => ({ ...prev, [focusItemId]: true }));
    }

    setHighlightedId(focusItemId);
    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(focusItemId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);

    const clearTimer = window.setTimeout(() => {
      setHighlightedId((curr) => (curr === focusItemId ? null : curr));
    }, 2400);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusItemId, sheet.id, sheet.theoryParts, sheet.solvedProblems]);

  useEffect(() => {
    if (!focusItemId) {
      setExpandedProblems({});
    }
  }, [sheet.id, focusItemId]);

  const toggleProblem = (id: string) => {
    setExpandedProblems(prev => {
      const current = prev[id] ?? showAnswers;
      return {
        ...prev,
        [id]: !current
      };
    });
  };

  const handleToggleShowAnswers = () => {
    setShowAnswers((prev) => {
      const next = !prev;
      setExpandedProblems({});
      if (!next) {
        if (printMode === "full-answers" || printMode === "problems-answers") {
          setPrintMode("worksheet");
        }
      } else {
        if (printMode === "worksheet") {
          setPrintMode("full-answers");
        }
      }
      return next;
    });
  };

  const handlePrintModeChange = (mode: SheetPrintMode) => {
    setPrintMode(mode);
    if (mode === "worksheet") {
      setShowAnswers(false);
      setExpandedProblems({});
    } else if (mode === "full-answers" || mode === "problems-answers") {
      setShowAnswers(true);
      setExpandedProblems({});
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getPdfFilenameTitle = () => {
    const slug = sheet.title
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    const suffix =
      printMode === "worksheet"
        ? "Worksheet"
        : printMode === "problems-answers"
        ? "Problems_With_Answers"
        : printMode === "open-only"
        ? "Selected_Solutions"
        : "Full_Sheet_With_Answers";
    return `ELCn114_Sheet_${sheet.number}_${slug}_${suffix}`;
  };

  useEffect(() => {
    let savedTitle = document.title;

    const handleBeforePrint = () => {
      savedTitle = document.title;
      document.title = getPdfFilenameTitle();
    };

    const handleAfterPrint = () => {
      document.title = savedTitle;
    };

    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [sheet.number, sheet.title, printMode]);

  const handlePrint = () => {
    const prevTitle = document.title;
    document.title = getPdfFilenameTitle();
    window.print();
    window.setTimeout(() => {
      if (document.title !== prevTitle) {
        document.title = prevTitle;
      }
    }, 1000);
  };

  const printModeLabel =
    printMode === "full-answers"
      ? "Complete Sheet & Worked Answers"
      : printMode === "problems-answers"
      ? "Problems & Worked Answers"
      : printMode === "worksheet"
      ? "Practice Worksheet (No Answers)"
      : "Selected Open Solutions";

  const filteredTheory = sheet.theoryParts.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.keyFormulas.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredProblems = sheet.solvedProblems.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.officialSolution.governingFormula.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCount = sheet.theoryParts.length + sheet.solvedProblems.length;
  const shouldPrintTheory = printMode === "full-answers" || printMode === "open-only";
  const showTheoryOnScreen = activeSection === "all" || activeSection === "theory";
  const showProblemsOnScreen = activeSection === "all" || activeSection === "problems";

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Editorial Publication Masthead (Print / PDF Only) */}
      <div className="hidden print:block print-sheet-banner">
        <div className="flex items-center justify-between text-[7.5pt] font-mono font-semibold uppercase tracking-[0.14em] text-slate-600 mb-1.5">
          <span>Modern Academy for Engineering &amp; Technology</span>
          <span>ELCn114 · Tutorial Sheet 0{sheet.number}</span>
        </div>
        <h1 className="font-editorial font-bold text-black mt-0 mb-1">
          {sheet.title}
        </h1>
        <p className="font-editorial italic text-[10.5pt] text-slate-700 leading-snug mb-3">
          {sheet.subtitle}
        </p>
        <div className="grid grid-cols-3 gap-4 border-t border-slate-300 pt-2 text-[8.5pt]">
          <div>
            <div className="font-mono text-[7pt] uppercase tracking-[0.1em] text-slate-500">
              Instructors
            </div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {sheet.instructor}
            </div>
          </div>
          <div>
            <div className="font-mono text-[7pt] uppercase tracking-[0.1em] text-slate-500">
              Edition Mode
            </div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {printModeLabel}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[7pt] uppercase tracking-[0.1em] text-slate-500">
              Document Scope
            </div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5">
              {shouldPrintTheory ? `${filteredTheory.length} Derivations · ` : ""}
              {filteredProblems.length} Problems
            </div>
          </div>
        </div>
      </div>

      {/* Compact Guide Contents Index (Print / PDF Only) */}
      <div className="hidden print:block print-toc-strip">
        <div className="font-mono text-[7.2pt] font-bold uppercase tracking-[0.14em] text-indigo-900 mb-1.5">
          Guide Contents at a Glance
        </div>
        <div className={`grid gap-4 text-[8.2pt] leading-snug ${shouldPrintTheory && filteredTheory.length > 0 ? "grid-cols-2" : "grid-cols-1"}`}>
          {shouldPrintTheory && filteredTheory.length > 0 && (
            <div>
              <div className="font-semibold text-slate-900 mb-1">
                Part I — Theory &amp; Proofs
              </div>
              <ul className="space-y-0.5 text-slate-700">
                {filteredTheory.map((t, idx) => (
                  <li key={t.id} className="truncate">
                    <span className="font-mono text-[7.5pt] font-semibold text-indigo-900 mr-1.5">
                      §{sheet.number}.{idx + 1}
                    </span>
                    <span>{t.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {filteredProblems.length > 0 && (
            <div>
              <div className="font-semibold text-slate-900 mb-1">
                Part II — Analytical Problems
              </div>
              <ul className="space-y-0.5 text-slate-700">
                {filteredProblems.map((p) => (
                  <li key={p.id} className="truncate">
                    <span className="font-mono text-[7.5pt] font-semibold text-indigo-900 mr-1.5">
                      #{String(p.problemNumber).padStart(2, "0")}
                    </span>
                    <span>{p.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Screen Sheet Header */}
      <div className="sm:p-6 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 pb-4 border-b border-slate-800/80 sm:border-b print:hidden">
        <div className="flex flex-col gap-4">
          <div className="space-y-1.5 min-w-0 w-full">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-cyan-400 font-semibold">Sheet {sheet.number}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>ELCn114 Course Guide</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Modern Academy</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {sheet.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {sheet.subtitle}
            </p>
            <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Bookmark className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Instructors: <strong className="text-slate-200">{sheet.instructor}</strong></span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full min-w-0 print:hidden">
            <button
              type="button"
              onClick={handleToggleShowAnswers}
              aria-pressed={showAnswers}
              title={showAnswers ? "Hide worked solutions & final answers" : "Reveal all worked solutions & final answers"}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                showAnswers
                  ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/60"
                  : "bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300"
              }`}
            >
              {showAnswers ? <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              <span>Show Answers</span>
            </button>
            <select
              value={printMode}
              onChange={(e) => handlePrintModeChange(e.target.value as SheetPrintMode)}
              aria-label="Choose what to include in PDF export"
              className="px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-mono text-slate-200 min-h-[44px] max-w-full min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
            >
              <option value="full-answers">PDF: Full Sheet + Answers</option>
              <option value="problems-answers">PDF: Problems + Answers</option>
              <option value="worksheet">PDF: Worksheet (No Answers)</option>
              <option value="open-only">PDF: Open Solutions Only</option>
            </select>
            <button
              type="button"
              onClick={handlePrint}
              title="Print Sheet or Save as PDF"
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/40 text-xs font-semibold text-white whitespace-nowrap transition-colors min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onOpenConstants}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors min-h-[44px] text-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Constants
            </button>
            {onOpenChapterExam && (
              <button
                type="button"
                onClick={() => onOpenChapterExam(`ch${sheet.number}` as ChapterId)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white whitespace-nowrap transition-colors min-h-[44px] flex items-center justify-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                title={`Launch Chapter ${sheet.number} Examination & Assessment`}
              >
                <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>Examine Sheet {sheet.number}</span>
              </button>
            )}
            {onOpenExamTrainer && (
              <button
                type="button"
                onClick={onOpenExamTrainer}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white whitespace-nowrap transition-colors min-h-[44px] text-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Mocks
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-800/70 flex flex-col xl:flex-row xl:items-center justify-between gap-3 print:hidden">
          {/* Segmented Section Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950/80 border border-slate-800/80 w-full xl:w-auto min-w-0 max-w-full overflow-x-auto scrollbar-none gap-1">
            <button
              type="button"
              onClick={() => setActiveSection("all")}
              className={`flex-1 xl:flex-none px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                activeSection === "all" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="lg:hidden tabular-nums">All ({totalCount})</span>
              <span className="hidden lg:inline tabular-nums">Full Masterclass ({totalCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("theory")}
              className={`flex-1 xl:flex-none px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                activeSection === "theory" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="lg:hidden tabular-nums">Theory ({sheet.theoryParts.length})</span>
              <span className="hidden lg:inline tabular-nums">Part (I): Theory &amp; Proofs ({sheet.theoryParts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("problems")}
              className={`flex-1 xl:flex-none px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                activeSection === "problems" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="lg:hidden tabular-nums">Problems ({sheet.solvedProblems.length})</span>
              <span className="hidden lg:inline tabular-nums">Part (II): Problems ({sheet.solvedProblems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("exam")}
              className={`flex-1 xl:flex-none px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[44px] flex items-center justify-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                activeSection === "exam" ? "bg-cyan-600 text-white" : "text-cyan-400 hover:text-cyan-200"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="lg:hidden tabular-nums">Examine ({chapterExamCount})</span>
              <span className="hidden lg:inline tabular-nums">Part (III): Examine Sheet {sheet.number} ({chapterExamCount})</span>
            </button>
          </div>

          <div className="relative w-full xl:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={`Filter in Sheet ${sheet.number}...`}
              aria-label={`Filter topics and problems in Sheet ${sheet.number}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] pl-9 pr-11 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear filter"
                className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-xl active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Part (I): Theory & Official Proofs */}
      {(showTheoryOnScreen || shouldPrintTheory) && (
        <section
          className={
            showTheoryOnScreen && !shouldPrintTheory
              ? "space-y-3 sm:space-y-4 print:hidden"
              : !showTheoryOnScreen && shouldPrintTheory
              ? "hidden print:block space-y-3 sm:space-y-4"
              : "space-y-3 sm:space-y-4"
          }
        >
          <div className="print-part-header flex items-center gap-2 pb-1.5 border-b border-slate-800/80 print:border-slate-900">
            <BookOpen className="w-4 h-4 text-cyan-400 shrink-0 print:hidden" />
            <div>
              <div className="hidden print:block text-[7.2pt] font-mono font-bold uppercase tracking-[0.14em] text-indigo-900 mb-0.5">
                Part I · Foundational Theory &amp; Proofs
              </div>
              <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                <span className="print:hidden">Part (I): </span>Theory, Proofs &amp; Course Derivations
              </h2>
            </div>
          </div>

          {filteredTheory.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-0 sm:gap-4 divide-y divide-slate-800/70 sm:divide-y-0 print:block print:space-y-4 print:divide-y-0">
              {filteredTheory.map((item, idx) => (
                <TheoryCard
                  key={item.id}
                  item={item}
                  sectionCode={`§${sheet.number}.${idx + 1}`}
                  isHighlighted={highlightedId === item.id}
                  onCopy={copyToClipboard}
                  copiedId={copiedId}
                  printIncludeAll={printMode !== "open-only"}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-slate-900/50 border border-slate-800/80 p-6 text-center space-y-2.5 print:hidden">
              <p className="text-sm text-slate-300">
                No theory topics match &ldquo;<strong className="text-white">{searchQuery}</strong>&rdquo; in Sheet {sheet.number}.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Clear Filter
              </button>
            </div>
          )}
        </section>
      )}

      {/* Part (II): Solved Analytical Problems */}
      <section
        className={
          showProblemsOnScreen
            ? "space-y-3 sm:space-y-4 pt-2"
            : "hidden print:block space-y-3 sm:space-y-4 pt-2"
        }
      >
        {/* Chapter Examination Callout Row */}
        {onOpenChapterExam && (
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900/70 border border-indigo-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 font-semibold">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Interactive Testing Engine for Sheet {sheet.number}</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Test your answers on Sheet {sheet.number} problems with step-by-step AI grading and exam trap feedback.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChapterExam(`ch${sheet.number}` as ChapterId)}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors shrink-0 flex items-center justify-center gap-2 min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>Launch Sheet {sheet.number} Exam</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="print-part-header flex items-center justify-between pb-1.5 border-b border-slate-800/80 print:border-slate-900 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileCheck2 className="w-4 h-4 text-emerald-400 shrink-0 print:hidden" />
            <div>
              <div className="hidden print:block text-[7.2pt] font-mono font-bold uppercase tracking-[0.14em] text-indigo-900 mb-0.5">
                {printMode === "worksheet"
                  ? "Part II · Problem Set"
                  : "Part II · Worked Examples & Solutions"}
              </div>
              <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                <span className="print:hidden">Part (II): </span>
                {printMode === "worksheet"
                  ? "Practice Problems"
                  : "Problems & Worked Solutions"}
              </h2>
            </div>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
            {filteredProblems.length} Items
          </span>
        </div>

        {filteredProblems.length > 0 ? (
          <div className="divide-y divide-slate-800/70 sm:divide-y-0 sm:space-y-4 print:divide-y-0 print:space-y-3">
            {filteredProblems.map((prob) => {
              const isExpanded = expandedProblems[prob.id] ?? showAnswers;
              return (
                <ProblemCard
                  key={prob.id}
                  problem={prob}
                  isExpanded={isExpanded}
                  showAnswers={showAnswers}
                  onRevealAllAnswers={() => {
                    setShowAnswers(true);
                    setExpandedProblems({});
                    if (printMode === "worksheet") {
                      setPrintMode("full-answers");
                    }
                  }}
                  isHighlighted={highlightedId === prob.id}
                  onToggle={() => toggleProblem(prob.id)}
                  onCopy={copyToClipboard}
                  copiedId={copiedId}
                  printMode={printMode}
                />
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-900/50 border border-slate-800/80 p-6 text-center space-y-2.5 print:hidden">
            <p className="text-sm text-slate-300">
              No solved problems match &ldquo;<strong className="text-white">{searchQuery}</strong>&rdquo; in Sheet {sheet.number}.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              Show All Sheet {sheet.number} Problems
            </button>
          </div>
        )}
      </section>

      {/* Part (III): Embedded Chapter Examination & Assessment Suite */}
      {activeSection === "exam" && (
        <section className="space-y-4 pt-1 print:hidden">
          <ChapterExamArena
            initialChapterId={`ch${sheet.number}` as ChapterId}
            embedded={true}
            onOpenConstants={onOpenConstants}
            onOpenCalculator={onOpenCalculator}
          />
        </section>
      )}
    </div>
  );
};

interface TheoryCardProps {
  item: MasterclassTheoryItem;
  sectionCode?: string;
  isHighlighted?: boolean;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
  printIncludeAll?: boolean;
}

const TheoryCard: React.FC<TheoryCardProps> = ({
  item,
  sectionCode,
  isHighlighted = false,
  onCopy,
  copiedId,
  printIncludeAll = true,
}) => {
  const [isDerivationOpen, setIsDerivationOpen] = useState(true);

  return (
    <div
      id={item.id}
      className={`print-card print:h-auto min-w-0 scroll-mt-20 py-4 sm:p-5 sm:rounded-2xl sm:bg-slate-900/70 sm:border transition-colors flex flex-col justify-between space-y-3.5 h-full ${
        isHighlighted
          ? "sm:border-indigo-400 ring-2 ring-indigo-500/40"
          : "sm:border-slate-800/80 sm:hover:border-slate-700"
      }`}
    >
      <div className="space-y-3 min-w-0">
        {/* Title & Copy */}
        <div className="flex items-start justify-between gap-2.5">
          <h3 className="text-base sm:text-lg font-semibold text-white leading-snug tracking-tight">
            {sectionCode && (
              <span className="hidden print:inline-block font-mono text-[8.5pt] font-bold tracking-wider text-indigo-900 mr-2">
                {sectionCode}
              </span>
            )}
            {item.title}
          </h3>
          <button
            type="button"
            onClick={() => onCopy(item.statement, item.id)}
            className="print:hidden p-2 rounded-lg bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800/80 transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            title="Copy statement"
            aria-label={`Copy theory statement for ${item.title}`}
          >
            {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Statement */}
        <div className="text-[15px] sm:text-base text-slate-200 leading-[1.65] min-w-0">
          <FormattedContent content={item.statement} />
        </div>

        {/* Official Proof / Derivation (Hairline divider instead of inner card box) */}
        {item.proofOrDerivation && (
          <div className="pt-3 border-t border-slate-800/70 print:border-slate-200 space-y-2 min-w-0">
            <div className="hidden print:block text-[7.5pt] font-mono font-bold uppercase tracking-[0.14em] text-indigo-900">
              Derivation &amp; Proof
            </div>
            <div className="flex items-center justify-between gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setIsDerivationOpen(!isDerivationOpen)}
                className="flex items-center gap-2 text-left group min-h-[44px] py-1 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
                aria-expanded={isDerivationOpen}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider font-mono group-hover:text-indigo-200 transition-colors">
                  Official Proof &amp; Derivation
                </span>
                {isDerivationOpen ? (
                  <ChevronUp className="w-4 h-4 text-indigo-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-indigo-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onCopy(item.proofOrDerivation!, `${item.id}-proof`)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-indigo-200 hover:bg-slate-800 transition-colors shrink-0 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                title="Copy official derivation LaTeX"
                aria-label={`Copy derivation for ${item.title}`}
              >
                {copiedId === `${item.id}-proof` ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <div
              className={`print-proof-block text-[15px] sm:text-base text-slate-200 leading-[1.65] overflow-x-auto print:overflow-visible max-w-full ${
                isDerivationOpen ? "block" : printIncludeAll ? "hidden print:block" : "hidden"
              }`}
            >
              <FormattedContent content={item.proofOrDerivation} />
            </div>
          </div>
        )}

        {/* Governing Equations */}
        <div className="print-avoid-break space-y-1.5 pt-2 border-t border-slate-800/70 print:border-slate-200 min-w-0">
          <span className="text-xs print:text-[7.5pt] font-bold tracking-wider print:tracking-[0.14em] text-slate-400 uppercase font-mono block">
            Governing Equations
          </span>
          <div className="space-y-1.5">
            {item.keyFormulas.map((formula, idx) => (
              <div key={idx} className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800/60 overflow-x-auto print:overflow-visible max-w-full text-center scrollbar-none">
                <MathView math={formula} displayMode={true} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Course Takeaway */}
      <div className="print-avoid-break print-takeaway-box mt-auto pt-3 border-t border-slate-800/70 text-sm text-amber-300/95 leading-relaxed min-w-0">
        <span className="font-semibold text-amber-200 print:font-mono print:text-[7.8pt] print:uppercase print:tracking-[0.08em]">Key Takeaway: </span>
        <FormattedContent content={item.takeaway} />
      </div>
    </div>
  );
};

interface ProblemCardProps {
  problem: MasterclassProblem;
  isExpanded: boolean;
  showAnswers: boolean;
  onRevealAllAnswers: () => void;
  isHighlighted?: boolean;
  onToggle: () => void;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
  printMode: SheetPrintMode;
}

const ProblemCard: React.FC<ProblemCardProps> = ({
  problem,
  isExpanded,
  showAnswers,
  onRevealAllAnswers,
  isHighlighted = false,
  onToggle,
  onCopy,
  copiedId,
  printMode,
}) => {
  const [showPracticePad, setShowPracticePad] = useState(false);
  const [showSolutionSteps, setShowSolutionSteps] = useState(true);
  const [stepScore, setStepScore] = useState<number | null>(null);

  const shouldPrintBody = printMode === "open-only" ? isExpanded : true;
  const shouldPrintSolution =
    showAnswers &&
    (printMode === "full-answers" ||
      printMode === "problems-answers" ||
      (printMode === "open-only" && isExpanded));
  const shouldShowSolutionOnScreen = showAnswers && showSolutionSteps;

  const handleSaveSheetWork = (
    _steps: string[],
    _finalLatex: string,
    analysis?: AIStepAnalysisResult
  ) => {
    if (analysis) {
      setStepScore(analysis.scorePercent);
    }
  };

  return (
    <div
      id={problem.id}
      className={`print-card min-w-0 scroll-mt-20 sm:rounded-2xl sm:bg-slate-900/70 sm:border overflow-hidden print:overflow-visible transition-colors ${
        isHighlighted
          ? "sm:border-cyan-400 ring-2 ring-cyan-500/40"
          : "sm:border-slate-800/80"
      }`}
    >
      {/* Problem Header (Accessible full-row tap button) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="print-keep w-full text-left py-3.5 sm:p-4 min-h-[44px] cursor-pointer hover:bg-slate-900/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 select-none active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <span className="print:hidden font-mono text-sm sm:text-base font-bold tabular-nums text-cyan-400 shrink-0 mt-0.5 sm:mt-0">
            #{problem.problemNumber}
          </span>
          <div className="min-w-0 flex-1">
            <div className="hidden print:block font-mono text-[7.5pt] font-bold uppercase tracking-[0.14em] text-indigo-900 mb-0.5">
              Problem {String(problem.problemNumber).padStart(2, "0")}
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-white leading-snug line-clamp-2 print:line-clamp-none">
              {problem.title}
            </h3>
            {!isExpanded && (
              <div className="print:hidden text-xs sm:text-sm text-slate-400 line-clamp-2 sm:line-clamp-1 mt-1 leading-relaxed">
                <FormattedContent content={problem.statement} className="space-y-0 [&>p]:my-0 [&>p]:text-xs [&>p]:sm:text-sm [&>p]:text-slate-400 [&>p]:leading-relaxed" />
              </div>
            )}
          </div>
        </div>

        <div className="print:hidden flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-1 sm:pt-0 pl-8 sm:pl-0">
          {stepScore !== null && (
            <span className="text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-indigo-950 text-cyan-300 border border-indigo-500/50">
              {stepScore}% Credit
            </span>
          )}
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {problem.officialSolution.calculationSteps.length} Steps
          </span>
          <span
            aria-hidden="true"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 flex items-center justify-center"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      {/* Solution & Step Practice Body */}
      <div
        className={`${
          isExpanded ? "block" : shouldPrintBody ? "hidden print:block" : "hidden"
        } py-3.5 sm:p-5 print:p-0 print:pt-2 border-t border-slate-800/70 print:border-slate-200 space-y-4 print:space-y-3 text-[15px] sm:text-base min-w-0`}
      >
        {/* Statement */}
        <div className="text-slate-100 leading-[1.65] text-[15px] sm:text-base min-w-0">
          <FormattedContent content={problem.statement} />
        </div>

        {/* Unboxed Given & Required Technical Ledger */}
        <div className="print-avoid-break print-ledger-bar py-2.5 border-y border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs sm:text-sm min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            <span className="text-indigo-400 font-bold uppercase text-xs print:text-[7.5pt] print:tracking-[0.1em]">Given:</span>
            {problem.givenParameters.map((p, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-slate-200">
                <MathView math={p} displayMode={false} />
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800/50 print:border-slate-300 min-w-0">
            <span className="text-cyan-400 font-bold uppercase text-xs print:text-[7.5pt] print:tracking-[0.1em]">Find:</span>
            {problem.requiredAnswers.map((r, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-slate-100">
                <MathView math={r} displayMode={false} />
              </span>
            ))}
          </div>
        </div>

        {/* Worksheet Mode: Lined Paper Workspace for Handwriting in Print */}
        {printMode === "worksheet" && (
          <div className="hidden print:block print-worksheet-lines pt-2 space-y-5">
            <div className="text-[8.5pt] font-mono font-semibold uppercase tracking-wider text-slate-500">
              Student Workspace:
            </div>
            <div className="border-b border-dashed border-slate-300 h-5" />
            <div className="border-b border-dashed border-slate-300 h-5" />
            <div className="border-b border-dashed border-slate-300 h-5" />
            <div className="border-b border-dashed border-slate-300 h-5" />
          </div>
        )}

        {/* Clean Segmented Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="inline-flex p-1 rounded-lg bg-slate-950/80 border border-slate-800/80 gap-1">
            {showAnswers && (
              <button
                type="button"
                onClick={() => {
                  setShowSolutionSteps(true);
                  setShowPracticePad(false);
                }}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  showSolutionSteps && !showPracticePad
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Step-by-Step Solution
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setShowPracticePad((prev) => {
                  const next = !prev;
                  if (showAnswers) {
                    setShowSolutionSteps(!next);
                  }
                  return next;
                });
              }}
              className={`px-3 py-2 rounded-md text-xs font-semibold transition-colors min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                showPracticePad
                  ? "bg-indigo-600 text-white"
                  : "text-cyan-300 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Practice Notebook</span>
            </button>
          </div>

          {shouldShowSolutionOnScreen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCopy(
                  [
                    ...problem.officialSolution.calculationSteps.map((s) => `${s.step}: ${s.latex}`),
                    `Final Answer: ${problem.officialSolution.finalValue} ${problem.officialSolution.units}`.trim(),
                  ].join("\n"),
                  problem.id
                );
              }}
              aria-label={`Copy solution steps for problem ${problem.problemNumber}`}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800/80 min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {copiedId === problem.id ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === problem.id ? "Copied" : "Copy"}</span>
            </button>
          )}
        </div>

        {!showAnswers && !showPracticePad && (
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-sm text-slate-300 print:hidden">
            <span>Solutions are currently hidden. Toggle Show Answers or open Practice Notebook.</span>
            <button
              type="button"
              onClick={onRevealAllAnswers}
              className="px-3 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold text-xs min-h-[44px] flex items-center justify-center gap-1.5 shrink-0 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Show Answers</span>
            </button>
          </div>
        )}

        {/* Interactive Mobile LaTeX & AI Step Solver */}
        {showPracticePad && (
          <div className="print:hidden">
            <MobileStepSolver
              problemId={problem.id}
              problemTitle={problem.title}
              problemPrompt={problem.statement}
              governingFormula={problem.officialSolution.governingFormula}
              officialSteps={problem.officialSolution.calculationSteps.map((s) => ({
                step: s.step,
                latex: s.latex,
                explanation: s.note,
              }))}
              expectedValue={problem.officialSolution.finalValue}
              units={problem.officialSolution.units}
              onSaveWork={handleSaveSheetWork}
              compact={true}
            />
          </div>
        )}

        {/* Clean Unboxed Step-by-Step Solution Breakdown & Final Answer */}
        {(shouldShowSolutionOnScreen || shouldPrintSolution) && (
          <div
            className={`${
              shouldShowSolutionOnScreen && shouldPrintSolution
                ? "block"
                : shouldShowSolutionOnScreen && !shouldPrintSolution
                ? "block print:hidden"
                : "hidden print:block"
            } divide-y divide-slate-800/70 print:divide-slate-200 border-t border-slate-800/80 print:border-slate-300`}
          >
            <div className="hidden print:block text-[7.5pt] font-mono font-bold uppercase tracking-[0.14em] text-indigo-900 pt-2.5 pb-1">
              Worked Solution Methodology
            </div>
            {/* Step 0: Starting Formula */}
            <div className="print-step-row py-3 print:py-2 space-y-1.5 min-w-0">
              <span className="text-xs print:text-[7.5pt] font-mono font-bold uppercase tracking-wider text-indigo-300 block">
                Governing Law
              </span>
              <div className="overflow-x-auto print:overflow-visible max-w-full py-0.5 text-[15px] sm:text-base">
                <MathView math={problem.officialSolution.governingFormula} displayMode={false} />
              </div>
            </div>

            {/* Numbered Step Rows */}
            {problem.officialSolution.calculationSteps.map((s, idx) => (
              <div key={idx} className="print-step-row py-3 print:py-2 space-y-1.5 min-w-0">
                <div className="flex items-baseline gap-2 text-sm sm:text-[15px]">
                  <span className="font-mono text-cyan-400 font-bold tabular-nums">
                    <span className="print:hidden">{idx + 1}.</span>
                    <span className="hidden print:inline text-[8pt] uppercase tracking-wider">Step {idx + 1} ·</span>
                  </span>
                  <span className="font-semibold text-white">{s.step}</span>
                </div>

                {s.note && (
                  <div className="text-sm text-slate-300 leading-relaxed pl-4">
                    <FormattedContent content={s.note} />
                  </div>
                )}

                <div className="pl-4 overflow-x-auto print:overflow-visible max-w-full py-0.5 text-slate-100 text-[15px] sm:text-base">
                  <MathView math={s.latex} displayMode={false} />
                </div>
              </div>
            ))}

            {/* Highlighted Final Answer */}
            <div className="py-3 print:py-1 border-t border-slate-800/70 print:border-none">
              <div className="print-answer-box p-3 sm:p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 print-avoid-break">
                <div className="flex items-center gap-2 shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                    Final Answer
                  </span>
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-white pl-6 sm:pl-0 break-words">
                  {problem.officialSolution.finalValue}
                  {problem.officialSolution.units ? (
                    <span className="ml-2 text-xs sm:text-sm font-medium text-emerald-300">
                      {problem.officialSolution.units}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Exam Pitfall Warning */}
            {problem.pitfallWarning && (
              <div className="pt-3 print:border-none">
                <div className="print-trap-box rounded-xl p-3 bg-amber-950/25 border border-amber-500/30 text-amber-300/95 flex items-start gap-2 text-sm leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                  <div className="leading-relaxed min-w-0">
                    <strong className="font-mono text-xs uppercase text-amber-300 mr-1.5">
                      Exam Trap:
                    </strong>
                    <FormattedContent content={problem.pitfallWarning} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

