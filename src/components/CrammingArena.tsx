import React, { useMemo, useState } from "react";
import { CRAMMING_MOCK_EXAMS } from "../lib/reflibData";
import { ChapterExamQuestion, ChapterId } from "../types";
import { evaluateStudentAnswer } from "../lib/physicsEvaluator";
import { MathView, FormattedContent } from "./LaTeXRenderer";
import { MobileStepSolver, AIStepAnalysisResult } from "./MobileStepSolver";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Clock,
  Award,
  ArrowRight,
  Calculator,
  Zap,
  ChevronLeft,
  RotateCcw,
} from "lucide-react";

interface CrammingArenaProps {
  onOpenConstants: () => void;
  onOpenCalculator?: () => void;
}

interface MockEvaluationRecord {
  status: "perfect" | "warning" | "incorrect";
  feedback: string;
  diagnosticTip?: string;
  points: number;
}

export const CrammingArena: React.FC<CrammingArenaProps> = ({
  onOpenConstants,
  onOpenCalculator,
}) => {
  const [selectedExamId, setSelectedExamId] = useLocalStorage<string>(
    "cramming_selectedExamId",
    "mock-1"
  );
  const [currentQuestionIdx, setCurrentQuestionIdx] = useLocalStorage<number>(
    "cramming_currentQuestionIdx",
    0
  );
  const [userInputs, setUserInputs, resetUserInputs] = useLocalStorage<Record<string, string>>(
    "cramming_userInputs",
    {}
  );
  const [userSteps, setUserSteps, resetUserSteps] = useLocalStorage<Record<string, string[]>>(
    "cramming_userSteps",
    {}
  );
  const [evaluatedAnswers, setEvaluatedAnswers, resetEvaluatedAnswers] = useLocalStorage<
    Record<string, MockEvaluationRecord>
  >("cramming_evaluatedAnswers", {});
  const [revealedSolutions, setRevealedSolutions, resetRevealedSolutions] = useLocalStorage<
    Record<string, boolean>
  >("cramming_revealedSolutions", {});
  const [confirmReset, setConfirmReset] = useState(false);

  const currentExam =
    CRAMMING_MOCK_EXAMS.find((e) => e.id === selectedExamId) || CRAMMING_MOCK_EXAMS[0];
  const safeQuestionIdx = Math.min(
    Math.max(0, currentQuestionIdx),
    Math.max(0, currentExam.questions.length - 1)
  );
  const currentQuestion = currentExam.questions[safeQuestionIdx] || currentExam.questions[0];

  const currentInputValue = userInputs[currentQuestion.id] || "";
  const currentStepsList = userSteps[currentQuestion.id] || [""];

  const examQuestionAdapter: ChapterExamQuestion = useMemo(() => {
    const sheetNum = parseInt(currentQuestion.sheetId.replace("sheet-", ""), 10) || 1;
    const chMap: Record<number, ChapterId> = { 1: "ch1", 2: "ch2", 3: "ch3", 4: "ch4" };
    return {
      id: currentQuestion.id,
      chapterId: chMap[sheetNum] || "ch1",
      sheetNumber: sheetNum,
      questionNumber: currentQuestion.questionNumber,
      officialSource: `Mock #${currentExam.examNumber} · Q${currentQuestion.questionNumber}`,
      title: `${currentExam.title} — Problem ${currentQuestion.questionNumber}`,
      topic: currentExam.description,
      difficulty: "exam-hall",
      points: 5,
      prompt: currentQuestion.prompt,
      given: [],
      targetUnknown: "Final Value",
      expectedValue: currentQuestion.numericalAnswer,
      units: currentQuestion.units,
      tolerance: currentQuestion.tolerance,
      governingFormula: currentQuestion.steps[0]?.latex || currentQuestion.answerLatex,
      pitfallWarning: currentQuestion.roundingWarningTips || "",
      tips: [],
      progressiveHints: ["", "", ""],
      solutionSteps: currentQuestion.steps.map((s) => ({
        step: s.step,
        latex: s.latex,
      })),
    };
  }, [currentExam, currentQuestion]);

  const handleResetCurrentExamProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetUserInputs();
    resetUserSteps();
    resetEvaluatedAnswers();
    resetRevealedSolutions();
    setCurrentQuestionIdx(0);
    setConfirmReset(false);
  };

  const handleSaveMockWork = (
    stepsList: string[],
    finalLatex: string,
    aiAnalysis?: AIStepAnalysisResult
  ) => {
    setUserSteps((prev) => ({
      ...prev,
      [currentQuestion.id]: stepsList,
    }));
    setUserInputs((prev) => ({
      ...prev,
      [currentQuestion.id]: finalLatex,
    }));

    if (aiAnalysis) {
      const points = Math.round((aiAnalysis.scorePercent / 100) * 5 * 10) / 10;
      const status: MockEvaluationRecord["status"] =
        aiAnalysis.scorePercent >= 85
          ? "perfect"
          : aiAnalysis.scorePercent >= 50
          ? "warning"
          : "incorrect";

      setEvaluatedAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          status,
          feedback:
            aiAnalysis.headline +
            " — " +
            (aiAnalysis.socraticHint || aiAnalysis.easyExplanation || aiAnalysis.nextHint),
          points,
        },
      }));
      return;
    }

    if (finalLatex.trim()) {
      const localEval = evaluateStudentAnswer(finalLatex, examQuestionAdapter);
      if (localEval.status === "correct") {
        setEvaluatedAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: {
            status: "perfect",
            feedback: localEval.feedback,
            diagnosticTip: localEval.diagnosticTip,
            points: 5,
          },
        }));
      } else if (localEval.status === "near-miss") {
        setEvaluatedAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: {
            status: "warning",
            feedback: localEval.feedback,
            diagnosticTip: localEval.diagnosticTip,
            points: 4,
          },
        }));
      }
    }
  };

  const handleGradeFinalAnswer = () => {
    const candidate =
      currentInputValue.trim() ||
      [...currentStepsList].reverse().find((l) => l.trim().length > 0) ||
      "";

    const localEval = evaluateStudentAnswer(candidate, examQuestionAdapter);
    const status: MockEvaluationRecord["status"] =
      localEval.status === "correct"
        ? "perfect"
        : localEval.status === "near-miss"
        ? "warning"
        : "incorrect";
    const points =
      localEval.status === "correct" ? 5 : localEval.status === "near-miss" ? 4 : 0;

    setEvaluatedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        status,
        feedback: localEval.feedback,
        diagnosticTip: localEval.diagnosticTip,
        points,
      },
    }));
  };

  const totalPoints = currentExam.questions.reduce(
    (sum, q) => sum + (evaluatedAnswers[q.id]?.points || 0),
    0
  );
  const maxPoints = currentExam.questions.length * 5;
  const activeEval = evaluatedAnswers[currentQuestion.id];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header: Mock Exam Simulator Status */}
      <div className="sm:p-6 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 pb-4 border-b border-slate-800/80 sm:border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-rose-400 font-semibold">Mock Exams</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>10 Practice Papers</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>ELCn114 Modern Academy</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {currentExam.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {currentExam.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-start lg:justify-end gap-2 pt-1 lg:pt-0 lg:shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800/80 text-center min-h-[44px] flex flex-col justify-center">
            <span className="text-xs text-slate-400 uppercase font-mono block leading-none">
              Mock Score
            </span>
            <span className="text-sm sm:text-base font-bold font-mono text-emerald-400 tabular-nums mt-0.5">
              {totalPoints.toFixed(1).replace(/\.0$/, "")} / {maxPoints} Pts
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenConstants}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Constants
          </button>
          {onOpenCalculator && (
            <button
              type="button"
              onClick={onOpenCalculator}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-cyan-300 transition-colors min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Calculator className="w-4 h-4" />
              <span className="hidden sm:inline">Calculator</span>
            </button>
          )}
          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetCurrentExamProgress}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleResetCurrentExamProgress}
              title="Reset answers for current session"
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-800/60 text-xs font-medium text-slate-300 hover:text-rose-300 transition-colors min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Exam Room Selector Tabs (Mobile Scrollable) */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 scrollbar-none">
        {CRAMMING_MOCK_EXAMS.map((exam) => (
          <button
            key={exam.id}
            type="button"
            onClick={() => {
              setSelectedExamId(exam.id);
              setCurrentQuestionIdx(0);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 min-h-[44px] shrink-0 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              selectedExamId === exam.id
                ? "bg-rose-600 text-white shadow-md font-semibold"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>Mock #{exam.examNumber}</span>
          </button>
        ))}
      </div>

      {/* Mobile & Desktop Quick Problem Switcher */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
        {currentExam.questions.map((q, idx) => {
          const ev = evaluatedAnswers[q.id];
          const isCurrent = idx === safeQuestionIdx;
          let pillClass = "bg-slate-900 text-slate-400 border border-slate-800";
          if (ev?.status === "perfect") {
            pillClass = "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-bold";
          } else if (ev?.status === "warning") {
            pillClass = "bg-amber-950/80 text-amber-300 border border-amber-500/40 font-bold";
          } else if (ev?.status === "incorrect") {
            pillClass = "bg-rose-950/80 text-rose-300 border border-rose-500/40 font-bold";
          }
          if (isCurrent) {
            pillClass = "bg-rose-600 text-white border border-rose-400 font-bold";
          }
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentQuestionIdx(idx)}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl text-xs font-mono tabular-nums shrink-0 flex items-center justify-center transition-colors active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${pillClass}`}
            >
              Q{q.questionNumber}
            </button>
          );
        })}
      </div>

      {/* Full-Width Modern Notebook Examination Surface */}
      <div className="sm:p-6 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 space-y-4 min-w-0">
        {/* Question Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="font-mono font-bold tabular-nums text-base text-rose-400">
              Q{currentQuestion.questionNumber}
            </span>
            <span className="text-sm font-semibold text-white tabular-nums">
              Problem {safeQuestionIdx + 1} of {currentExam.questions.length}
            </span>
            <span className="text-xs font-mono text-amber-400 tabular-nums">· 5 Pts</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>{currentExam.timeMinutes} min Paper</span>
          </div>
        </div>

        {/* Prompt Statement */}
        <div className="text-[15px] sm:text-base text-slate-100 leading-[1.65] font-sans overflow-x-auto min-w-0">
          <FormattedContent content={currentQuestion.prompt} />
        </div>

        {/* Modern LaTeX Notebook + Docked Keypad + Instant 0ms & AI Step Verification */}
        <MobileStepSolver
          problemId={currentQuestion.id}
          problemTitle={`Mock #${currentExam.examNumber} Q${currentQuestion.questionNumber}`}
          problemPrompt={currentQuestion.prompt}
          governingFormula={currentQuestion.steps[0]?.latex || currentQuestion.answerLatex}
          officialSteps={currentQuestion.steps.map((st) => ({
            step: st.step,
            latex: st.latex,
          }))}
          expectedValue={currentQuestion.numericalAnswer}
          units={currentQuestion.units}
          initialSteps={currentStepsList}
          initialFinalLatex={currentInputValue}
          onSaveWork={handleSaveMockWork}
        />

        {/* Explicit Grade Final Answer Trigger + Diagnostic Feedback */}
        <div className="space-y-3 pt-2 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleGradeFinalAnswer}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Award className="w-4 h-4" />
              <span>Grade Final Value</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setRevealedSolutions((prev) => ({
                  ...prev,
                  [currentQuestion.id]: !prev[currentQuestion.id],
                }))
              }
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>
                {revealedSolutions[currentQuestion.id]
                  ? "Hide Solution Reference"
                  : "Reveal Official Solution"}
              </span>
            </button>
          </div>

          {activeEval && (
            <div
              className={`p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                activeEval.status === "perfect"
                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                  : activeEval.status === "warning"
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-200"
                  : "bg-rose-500/10 border-rose-500/40 text-rose-200"
              }`}
            >
              {activeEval.status === "perfect" ? (
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-sm leading-relaxed min-w-0">
                <div className="font-semibold">
                  <FormattedContent content={activeEval.feedback} />
                </div>
                {activeEval.diagnosticTip && (
                  <div className="text-sm text-slate-200 opacity-95">
                    <FormattedContent content={activeEval.diagnosticTip} />
                  </div>
                )}
                {currentQuestion.roundingWarningTips && (
                  <div className="text-xs sm:text-sm text-slate-300 opacity-95">
                    <FormattedContent content={currentQuestion.roundingWarningTips} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Revealed Official Derivation & Steps (Flat hairline list) */}
        {revealedSolutions[currentQuestion.id] && (
          <div className="pt-3 border-t border-slate-800/70 space-y-3 text-sm min-w-0">
            <span className="text-xs font-bold text-indigo-400 uppercase font-mono block">
              Official Solution Reference
            </span>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/60 overflow-x-auto max-w-full">
              <MathView math={currentQuestion.answerLatex} displayMode={true} />
            </div>
            <div className="text-sm text-slate-200 leading-relaxed">
              <FormattedContent content={currentQuestion.explanation} />
            </div>
            <div className="divide-y divide-slate-800/60 border-t border-slate-800/60">
              {currentQuestion.steps.map((st, i) => (
                <div key={i} className="py-2.5 space-y-1 min-w-0">
                  <span className="text-slate-300 block text-xs font-mono tabular-nums">
                    {i + 1}. {st.step}
                  </span>
                  <div className="overflow-x-auto max-w-full">
                    <MathView math={st.latex} displayMode={true} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Previous / Next Navigation Bar */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/70 gap-2">
          <button
            type="button"
            disabled={safeQuestionIdx === 0}
            onClick={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none min-h-[44px] flex items-center gap-1.5 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs font-mono tabular-nums text-slate-400">
            {safeQuestionIdx + 1} / {currentExam.questions.length}
          </span>

          <button
            type="button"
            disabled={safeQuestionIdx >= currentExam.questions.length - 1}
            onClick={() =>
              setCurrentQuestionIdx((i) =>
                Math.min(currentExam.questions.length - 1, i + 1)
              )
            }
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

