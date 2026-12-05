import React, { useState } from "react";
import { EXAM_QUESTIONS } from "../lib/examQuestions";
import { ExamQuestion } from "../types";
import { MathView, FormattedContent } from "./LaTeXRenderer";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  ChevronRight,
  ChevronLeft,
  Award,
  RotateCcw,
} from "lucide-react";

export const ExamTrainer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useLocalStorage<number>("trainer_current_idx", 0);
  const [selectedAnswers, setSelectedAnswers, resetSelectedAnswers] = useLocalStorage<Record<string, string>>("trainer_selected_answers", {});
  const [revealedSolutions, setRevealedSolutions, resetRevealedSolutions] = useLocalStorage<Record<string, boolean>>("trainer_revealed_solutions", {});
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredQuestions = EXAM_QUESTIONS.filter((q) => {
    if (typeFilter === "all") return true;
    return q.type.startsWith(typeFilter);
  });

  const safeIndex = Math.min(Math.max(0, currentIndex), filteredQuestions.length - 1);
  const activeQuestion: ExamQuestion = filteredQuestions[safeIndex] || EXAM_QUESTIONS[0];
  const currentAnswer = selectedAnswers[activeQuestion.id];
  const isRevealed = revealedSolutions[activeQuestion.id];

  const handleSelectOption = (optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: optionId,
    }));
  };

  const handleToggleReveal = () => {
    setRevealedSolutions((prev) => ({
      ...prev,
      [activeQuestion.id]: !prev[activeQuestion.id],
    }));
  };

  const handleReset = () => {
    resetSelectedAnswers();
    resetRevealedSolutions();
    setCurrentIndex(0);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  let correctCount = 0;
  Object.entries(selectedAnswers).forEach(([qId, ans]) => {
    const q = EXAM_QUESTIONS.find((item) => item.id === qId);
    if (q && q.correctOption === ans) {
      correctCount++;
    }
  });

  return (
    <div className="space-y-5">
      {/* Title & Filter Bar */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 shrink-0">
                <GraduationCap className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Modern Academy Exam Trainer (Physics 3)
              </h1>
            </div>
            <p className="text-sm text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
              Authentic high-yield problems aligned with ELCN114 / ELC 214 midterms and finals.
              Enforcing two-part MCQs, formal derivations, boundary probability, and relativistic
              coordinate matrices.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-xs text-slate-400 font-mono">Performance:</div>
              <div className="text-sm font-bold font-mono text-emerald-400 tabular-nums">
                {correctCount} / {answeredCount} Correct
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors min-h-[40px]"
              title="Reset Exam Session"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-800/70">
          <span className="text-xs text-slate-400 font-mono">Filter Type:</span>
          {[
            { id: "all", label: "All Question Types" },
            { id: "Type A", label: "Type A: Two-Part MCQ" },
            { id: "Type B", label: "Type B: Formal Derivations" },
            { id: "Type C", label: "Type C: Boundary Probability" },
            { id: "Type D", label: "Type D: Relativistic Coordinates" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setTypeFilter(f.id);
                setCurrentIndex(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                typeFilter === f.id
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  : "bg-slate-950/80 text-slate-400 hover:bg-slate-800 border border-slate-800"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Question Surface */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 space-y-5">
        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
              {activeQuestion.type}
            </span>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {activeQuestion.chapterId.toUpperCase()} &bull; Problem {currentIndex + 1} of{" "}
              {filteredQuestions.length}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {currentIndex + 1}/{filteredQuestions.length}
            </span>
            <button
              type="button"
              disabled={currentIndex >= filteredQuestions.length - 1}
              onClick={() =>
                setCurrentIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1))
              }
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Title & Prompt */}
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-semibold text-white">
            {activeQuestion.title}
          </h2>
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[15px] sm:text-base text-slate-200 leading-[1.65] font-sans">
            <FormattedContent content={activeQuestion.promptLatex} />
          </div>
        </div>

        {/* Multiple Choice Options */}
        {activeQuestion.options && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block font-mono">
              Select Your Answer:
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {activeQuestion.options.map((opt) => {
                const isSelected = currentAnswer === opt.id;
                const isCorrect = isRevealed && opt.id === activeQuestion.correctOption;
                const isWrong =
                  isRevealed && isSelected && opt.id !== activeQuestion.correctOption;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`w-full text-left p-3.5 rounded-xl border text-sm font-sans transition-colors flex items-start gap-3 min-w-0 ${
                      isCorrect
                        ? "bg-emerald-950/40 border-emerald-500/80 text-emerald-200"
                        : isWrong
                        ? "bg-rose-950/40 border-rose-500/80 text-rose-200"
                        : isSelected
                        ? "bg-indigo-950/60 border-indigo-500 text-white"
                        : "bg-slate-950/80 border-slate-800/80 text-slate-300 hover:bg-slate-800/60"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="flex-1 pt-0.5 leading-relaxed">{opt.text}</span>
                    {isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {isWrong && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
          <button
            type="button"
            onClick={handleToggleReveal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors min-h-[40px]"
          >
            <Eye className="w-4 h-4" />
            <span>
              {isRevealed ? "Hide Solution Track" : "Reveal Full Solution & Rubric"}
            </span>
          </button>

          {activeQuestion.correctOption && isRevealed && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-slate-400">Official Modern Academy Key:</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                Option {activeQuestion.correctOption}
              </span>
            </div>
          )}
        </div>

        {/* Solution & Rubric Reveal Panel */}
        {isRevealed && (
          <div className="pt-5 border-t border-slate-800 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
              <Award className="w-4 h-4 shrink-0" />
              <span>Full Modern Academy Mathematical Solution &amp; Rubric Track</span>
            </div>

            {/* Starting Axiom */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm">
              <span className="text-indigo-400 font-mono text-xs block mb-1">
                Starting Axiom / Governing Law:
              </span>
              <div className="text-slate-200 leading-relaxed">
                <FormattedContent content={activeQuestion.solutionTrack.startingAxiom} />
              </div>
            </div>

            {/* Step-by-Step Derivation */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono block">
                Step-by-Step Mathematical Derivation:
              </span>
              <div className="divide-y divide-slate-800/60">
                {activeQuestion.solutionTrack.stepByStepDerivation.map((s, idx) => (
                  <div key={idx} className="py-3 first:pt-1 space-y-2 text-sm min-w-0">
                    <div className="font-semibold text-indigo-300">{s.step}</div>
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 overflow-x-auto">
                      <MathView math={s.mathLatex} displayMode={true} />
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                      {s.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mandatory Physical Justification */}
            <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-sm space-y-1">
              <span className="text-emerald-400 font-semibold uppercase tracking-wider text-xs font-mono block">
                Part 2: Mandatory Physical Justification
              </span>
              <p className="text-slate-200 leading-relaxed">
                {activeQuestion.solutionTrack.physicalJustification}
              </p>
            </div>

            {/* Common Traps */}
            <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-800/40 text-xs sm:text-sm space-y-1.5">
              <div className="text-rose-400 font-semibold uppercase tracking-wider text-xs font-mono flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Modern Academy Common Student Pitfalls &amp; Exam Traps</span>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-rose-200/90 leading-relaxed">
                {activeQuestion.solutionTrack.commonTraps.map((trap, i) => (
                  <li key={i}>{trap}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
