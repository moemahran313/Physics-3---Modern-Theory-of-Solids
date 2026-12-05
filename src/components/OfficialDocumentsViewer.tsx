import React, { useState, useEffect } from "react";
import {
  OFFICIAL_EXAMS,
  OfficialExam,
  ExamQuestionGroup,
  ExamPart,
} from "../lib/officialExamsData";
import {
  COURSE_LECTURE_PAGES,
  PHOTOELECTRIC_VS_COMPTON_TABLE,
} from "../lib/courseNotesData";
import { MathView } from "./MathView";
import { ScientificCalculator } from "./ScientificCalculator";
import { ExamPhysicsDiagram } from "./ExamPhysicsDiagram";
import {
  FileText,
  GraduationCap,
  BookOpen,
  Layers,
  Search,
  CheckCircle,
  XCircle,
  User,
  Clock,
  Info,
  Award,
  Calculator,
  Play,
  Pause,
  RotateCcw,
  Flag,
  Filter,
  CheckSquare,
  Eye,
  EyeOff,
  X,
} from "lucide-react";

interface OfficialDocumentsViewerProps {
  onOpenTerminalWithTopic: (topicTitle: string) => void;
}

type ViewSection =
  | "exams"
  | "simulation"
  | "topic-browser"
  | "lecture-notes"
  | "matrix";

export const OfficialDocumentsViewer: React.FC<OfficialDocumentsViewerProps> = () => {
  const [activeSection, setActiveSection] = useState<ViewSection>("exams");
  const [selectedExamId, setSelectedExamId] = useState<string>(
    OFFICIAL_EXAMS[0]?.id || "exam-2022-2023-spring"
  );
  const [activePageNumber, setActivePageNumber] = useState<number>(1);
  const [userSelectedOptions, setUserSelectedOptions] = useState<Record<string, string>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [userScratchpad, setUserScratchpad] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>("all");
  const [showCalculator, setShowCalculator] = useState<boolean>(false);

  const [timerSeconds, setTimerSeconds] = useState<number>(120 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [simActiveQuestionIndex, setSimActiveQuestionIndex] = useState<number>(0);

  const currentExam =
    OFFICIAL_EXAMS.find((e) => e.id === selectedExamId) || OFFICIAL_EXAMS[0];
  const currentPage =
    COURSE_LECTURE_PAGES.find((p) => p.pageNumber === activePageNumber) ||
    COURSE_LECTURE_PAGES[0];

  const allCurrentExamParts: Array<{
    group: ExamQuestionGroup;
    part: ExamPart;
    globalIndex: number;
  }> = [];
  let partCounter = 0;
  currentExam?.questions.forEach((q) => {
    q.parts.forEach((p) => {
      allCurrentExamParts.push({ group: q, part: p, globalIndex: partCounter++ });
    });
  });

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleSolutionReveal = (id: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFlagQuestion = (id: string) => {
    setFlaggedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectOption = (partId: string, optionId: string) => {
    setUserSelectedOptions((prev) => ({ ...prev, [partId]: optionId }));
  };

  const resetExamSession = () => {
    setUserSelectedOptions({});
    setRevealedSolutions({});
    setFlaggedQuestions({});
    setUserScratchpad({});
    setTimerSeconds(120 * 60);
    setIsTimerRunning(false);
    setSimActiveQuestionIndex(0);
  };

  const allExamsParts: Array<{
    exam: OfficialExam;
    group: ExamQuestionGroup;
    part: ExamPart;
  }> = [];
  OFFICIAL_EXAMS.forEach((exam) => {
    exam.questions.forEach((group) => {
      group.parts.forEach((part) => {
        allExamsParts.push({ exam, group, part });
      });
    });
  });

  const filteredTopicParts = allExamsParts.filter(({ exam, group, part }) => {
    const textToMatch =
      `${exam.academicYear} ${exam.semester} ${group.title} ${part.title} ${part.prompt}`.toLowerCase();
    const matchesSearch = textToMatch.includes(searchTerm.toLowerCase());

    if (selectedTopicFilter === "all") return matchesSearch;
    if (selectedTopicFilter === "photoelectric")
      return (
        matchesSearch &&
        (textToMatch.includes("photoelectric") ||
          textToMatch.includes("stopping potential") ||
          textToMatch.includes("work function"))
      );
    if (selectedTopicFilter === "compton")
      return (
        matchesSearch &&
        (textToMatch.includes("compton") || textToMatch.includes("scatter"))
      );
    if (selectedTopicFilter === "blackbody")
      return (
        matchesSearch &&
        (textToMatch.includes("blackbody") ||
          textToMatch.includes("planck") ||
          textToMatch.includes("wien") ||
          textToMatch.includes("rayleigh"))
      );
    if (selectedTopicFilter === "schrodinger")
      return (
        matchesSearch &&
        (textToMatch.includes("schrodinger") ||
          textToMatch.includes("well") ||
          textToMatch.includes("box") ||
          textToMatch.includes("wave function"))
      );
    if (selectedTopicFilter === "tunneling")
      return (
        matchesSearch &&
        (textToMatch.includes("tunnel") || textToMatch.includes("barrier"))
      );
    if (selectedTopicFilter === "atomic")
      return (
        matchesSearch &&
        (textToMatch.includes("bohr") ||
          textToMatch.includes("hydrogen") ||
          textToMatch.includes("quantum number") ||
          textToMatch.includes("orbital") ||
          textToMatch.includes("pauli"))
      );
    if (selectedTopicFilter === "relativity")
      return (
        matchesSearch &&
        (textToMatch.includes("relativ") ||
          textToMatch.includes("lorentz") ||
          textToMatch.includes("dilation") ||
          textToMatch.includes("contraction") ||
          textToMatch.includes("michelson"))
      );
    return matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* 1. Header & Navigation Hub */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 font-semibold mb-1">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span className="truncate">MODERN ACADEMY FOR ENGINEERING &amp; TECHNOLOGY</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Official Examination Archive &amp; Test Studio
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Authentic Physics 3 (ELCn114 / ELCN114) final papers with accredited model
              answers, marking keys, step-by-step mathematical proofs, and physics diagrams.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center shrink-0">
            <button
              type="button"
              onClick={() => setShowCalculator(!showCalculator)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-colors border min-h-[40px] ${
                showCalculator
                  ? "bg-cyan-500 text-slate-950 border-cyan-400"
                  : "bg-slate-950/80 hover:bg-slate-800 text-cyan-300 border-cyan-500/40"
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>{showCalculator ? "Hide Calculator" : "Scientific Calculator"}</span>
            </button>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 mt-4 overflow-x-auto border-t border-slate-800/70 pt-3 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveSection("exams")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-semibold whitespace-nowrap ${
              activeSection === "exams"
                ? "bg-indigo-600 text-white"
                : "bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Official Exam Papers</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection("simulation")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-semibold whitespace-nowrap ${
              activeSection === "simulation"
                ? "bg-rose-600 text-white"
                : "bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-rose-300 shrink-0" />
            <span>Timed Simulator (120m)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection("topic-browser")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-semibold whitespace-nowrap ${
              activeSection === "topic-browser"
                ? "bg-amber-600 text-white"
                : "bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Filter className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Cross-Year Topic Drill</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection("lecture-notes")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-semibold whitespace-nowrap ${
              activeSection === "lecture-notes"
                ? "bg-indigo-600 text-white"
                : "bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Lecture Transcripts</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection("matrix")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-semibold whitespace-nowrap ${
              activeSection === "matrix"
                ? "bg-indigo-600 text-white"
                : "bg-slate-950/80 border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>Photoelectric vs. Compton</span>
          </button>
        </div>
      </div>

      {/* Embedded Scientific Quantum Calculator */}
      {showCalculator && (
        <div>
          <ScientificCalculator floating={false} onClose={() => setShowCalculator(false)} />
        </div>
      )}

      {/* 1. OFFICIAL PAPERS VIEW */}
      {activeSection === "exams" && (
        <div className="space-y-5">
          {/* Exam Paper Switcher */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {OFFICIAL_EXAMS.map((exam) => {
              const isSelected = exam.id === selectedExamId;
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => {
                    setSelectedExamId(exam.id);
                    resetExamSession();
                  }}
                  className={`p-4 rounded-xl text-left border transition-colors flex flex-col justify-between min-w-0 ${
                    isSelected
                      ? "bg-slate-900 border-indigo-500 ring-1 ring-indigo-500 text-white"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <div className="w-full min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-indigo-400 font-bold mb-1 tabular-nums">
                      <span className="truncate">
                        {exam.academicYear} &bull; {exam.semester}
                      </span>
                      <span className="text-slate-500 shrink-0">{exam.examDate}</span>
                    </div>
                    <div className="font-bold text-sm text-slate-100 truncate">
                      {exam.subjectCode}: {exam.subjectName}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 truncate">
                      {exam.specialization} &bull; 4 Questions
                    </div>
                  </div>

                  <div className="mt-3 text-xs font-mono text-slate-400 flex items-center justify-between border-t border-slate-800/80 pt-2 w-full tabular-nums">
                    <span className="text-slate-500">Duration: {exam.duration}</span>
                    <span className="text-amber-400 font-bold">{exam.totalPoints} Marks</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Authentic Examination Document Surface */}
          {currentExam && (
            <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 space-y-6">
              {/* Paper Header Block */}
              <div className="border-b border-slate-800/80 pb-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/60 pb-2 gap-2">
                  <div>
                    Modern Academy For Engineering &amp; Technology in Maadi &bull; Basic Science Dpt.
                  </div>
                  <div className="text-indigo-400 font-semibold tabular-nums">
                    {currentExam.academicYear} ({currentExam.semester} Semester)
                  </div>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      Subject: {currentExam.subjectName} ({currentExam.subjectCode})
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1 font-mono tabular-nums">
                      <span>Spec.: {currentExam.specialization}</span>
                      <span>&bull;</span>
                      <span>Exam Date: {currentExam.examDate}</span>
                      <span>&bull;</span>
                      <span>Time: {currentExam.duration}</span>
                      <span>&bull;</span>
                      <span className="text-amber-400 font-bold">
                        Total: {currentExam.totalPoints} Marks
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection("simulation");
                      setIsTimerRunning(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold transition-colors self-start md:self-auto min-h-[40px] shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start 120m Simulation</span>
                  </button>
                </div>

                <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5 pt-1">
                  <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Examiners: {currentExam.examiners.join(", ")}</span>
                </div>
              </div>

              {/* Physical Constants Inset */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2.5">
                <div className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>PHYSICAL CONSTANTS PROVIDED IN EXAM PAPER</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs font-mono">
                  {currentExam.constantsProvided.map((c, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-2 rounded-lg bg-slate-900/60 border border-slate-800/70 text-slate-200 text-center flex items-center justify-center min-w-0 overflow-x-auto"
                    >
                      <MathView math={c} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Question Groups */}
              <div className="divide-y divide-slate-800/80">
                {currentExam.questions.map((qGroup) => (
                  <div
                    key={qGroup.questionNumber}
                    className="py-6 first:pt-2 last:pb-0 space-y-4 min-w-0"
                  >
                    {/* Question Header */}
                    <div className="flex items-center justify-between gap-3 border-b border-slate-800/70 pb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                          Q{qGroup.questionNumber}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-bold text-base sm:text-lg text-white">
                            {qGroup.title}
                          </h3>
                          {qGroup.competencyCode && (
                            <span className="text-xs font-mono text-indigo-400">
                              Competencies: [{qGroup.competencyCode}]
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="text-xs font-mono font-bold text-amber-400 tabular-nums shrink-0">
                        {qGroup.totalPoints} Marks
                      </span>
                    </div>

                    {/* Question Parts */}
                    <div className="divide-y divide-slate-800/60">
                      {qGroup.parts.map((part) => {
                        const isSolutionRevealed = revealedSolutions[part.id] ?? false;
                        const userChoice = userSelectedOptions[part.id];
                        const isFlagged = flaggedQuestions[part.id] ?? false;

                        return (
                          <div
                            key={part.id}
                            className={`py-4 first:pt-1 last:pb-0 transition-colors min-w-0 ${
                              isFlagged
                                ? "bg-amber-950/15 -mx-2 px-2 rounded-xl border border-amber-500/35"
                                : ""
                            }`}
                          >
                            {/* Part Header */}
                            <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-mono font-bold tabular-nums">
                                  Part {part.partNumber}
                                </span>
                                <span className="text-sm font-semibold text-slate-200">
                                  {part.title}
                                </span>
                                {part.points && (
                                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                                    ({part.points} Marks)
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleFlagQuestion(part.id)}
                                  aria-label={
                                    isFlagged
                                      ? `Unflag Part ${part.partNumber}`
                                      : `Flag Part ${part.partNumber} for review`
                                  }
                                  className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                                    isFlagged
                                      ? "bg-amber-500 text-slate-950 border-amber-400"
                                      : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                                  }`}
                                  title="Flag question"
                                >
                                  <Flag className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleSolutionReveal(part.id)}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                                    isSolutionRevealed
                                      ? "bg-emerald-950 text-emerald-300 border-emerald-600"
                                      : "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
                                  }`}
                                >
                                  {isSolutionRevealed ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    {isSolutionRevealed ? "Hide Solution" : "Model Solution"}
                                  </span>
                                </button>
                              </div>
                            </div>

                            {/* Prompt */}
                            <div className="text-[15px] sm:text-base text-slate-200 leading-[1.65] font-sans pt-1">
                              <MathView math={part.prompt} />
                            </div>

                            {/* Physics Diagram */}
                            {part.diagramType && <ExamPhysicsDiagram type={part.diagramType} />}

                            {/* MCQ Interactive Options */}
                            {part.options && part.options.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3">
                                {part.options.map((opt) => {
                                  const isSelected = userChoice === opt.id;
                                  const isCorrect =
                                    opt.correct || opt.id === part.correctOption;

                                  let btnStyle =
                                    "bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700";
                                  if (isSolutionRevealed || userChoice) {
                                    if (isCorrect)
                                      btnStyle =
                                        "bg-emerald-950/80 border-emerald-500 text-emerald-200";
                                    else if (isSelected)
                                      btnStyle = "bg-rose-950/80 border-rose-500 text-rose-200";
                                  } else if (isSelected) {
                                    btnStyle =
                                      "bg-indigo-950 border-indigo-500 text-indigo-200";
                                  }

                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() => handleSelectOption(part.id, opt.id)}
                                      className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-mono transition-colors flex items-center justify-between gap-2 min-w-0 ${btnStyle}`}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span className="w-6 h-6 rounded bg-slate-800 text-slate-200 flex items-center justify-center font-bold text-xs shrink-0">
                                          {opt.id}
                                        </span>
                                        <span className="break-words">{opt.text}</span>
                                      </div>
                                      {(isSolutionRevealed || userChoice) && isCorrect && (
                                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                                      )}
                                      {(isSolutionRevealed || userChoice) &&
                                        isSelected &&
                                        !isCorrect && (
                                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                                        )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Student Scratchpad */}
                            <div className="pt-3">
                              <textarea
                                value={userScratchpad[part.id] || ""}
                                onChange={(e) =>
                                  setUserScratchpad({
                                    ...userScratchpad,
                                    [part.id]: e.target.value,
                                  })
                                }
                                placeholder="Write step derivations, intermediate substitutions, or notes here..."
                                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-sm font-mono text-slate-200 placeholder-slate-600 focus:border-indigo-500 focus:outline-none min-h-[58px] resize-y"
                              />
                            </div>

                            {/* Revealed Model Solution Panel */}
                            {isSolutionRevealed && (
                              <div className="mt-4 border-t border-slate-800 pt-4 space-y-3">
                                <div className="flex items-center justify-between text-xs font-mono">
                                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                                    <Award className="w-4 h-4 shrink-0" />
                                    PROFESSOR&apos;S ACCREDITED MODEL ANSWER &amp; MARKING SCHEME
                                  </span>
                                </div>

                                <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-600/40 text-xs sm:text-sm font-mono text-emerald-200 overflow-x-auto">
                                  <span className="font-bold text-emerald-400">
                                    FINAL ANSWER:{" "}
                                  </span>
                                  <MathView math={part.modelAnswer.finalAnswer} />
                                </div>

                                <div className="divide-y divide-slate-800/60">
                                  {part.modelAnswer.steps.map((step, sIdx) => (
                                    <div key={sIdx} className="py-3 first:pt-1 space-y-1.5 text-sm min-w-0">
                                      <div className="font-bold font-mono text-xs text-indigo-300 tabular-nums">
                                        {sIdx + 1}. {step.title}
                                      </div>
                                      {step.math && (
                                        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 font-mono text-cyan-300 overflow-x-auto">
                                          <MathView math={step.math} />
                                        </div>
                                      )}
                                      <p className="text-slate-300 leading-relaxed font-sans text-sm">
                                        {step.explanation}
                                      </p>
                                    </div>
                                  ))}
                                </div>

                                {part.modelAnswer.rubricPoints && (
                                  <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-600/30 text-xs font-mono space-y-1">
                                    <div className="text-amber-400 font-bold flex items-center gap-1.5">
                                      <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                                      <span>MARKING ALLOCATION:</span>
                                    </div>
                                    <ul className="list-disc list-inside space-y-0.5 text-slate-300">
                                      {part.modelAnswer.rubricPoints.map((r, rIdx) => (
                                        <li key={rIdx}>{r}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. TIMED SIMULATION (120 MINS) */}
      {activeSection === "simulation" && (
        <div className="space-y-5">
          <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-rose-500/40 sm:rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono text-rose-300 font-bold mb-1">
                <Clock className="w-4 h-4 text-rose-400 shrink-0" />
                <span>EXAM ROOM SIMULATION (120 MINUTES)</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {currentExam.subjectName} ({currentExam.subjectCode})
              </h2>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-lg sm:text-xl font-bold text-cyan-300 flex items-center gap-2 tabular-nums">
                <Clock className="w-5 h-5 text-rose-400 shrink-0" />
                <span>{formatTimer(timerSeconds)}</span>
              </div>

              <button
                type="button"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                aria-label={isTimerRunning ? "Pause exam timer" : "Start exam timer"}
                className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border font-mono text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isTimerRunning
                    ? "bg-amber-600 text-white border-amber-400"
                    : "bg-emerald-600 text-white border-emerald-400"
                }`}
              >
                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={resetExamSession}
                aria-label="Reset exam session and timer"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                title="Reset session"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Question Jump Matrix */}
          <div className="-mx-3 sm:mx-0 p-4 sm:rounded-2xl bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 space-y-2.5">
            <div className="text-xs font-mono text-slate-400 flex flex-wrap items-center justify-between gap-2 tabular-nums">
              <span>QUESTION JUMP MATRIX ({allCurrentExamParts.length} TOTAL PARTS)</span>
              <span className="text-indigo-400 font-bold">
                Answered:{" "}
                {Object.keys(userSelectedOptions).length +
                  Object.keys(userScratchpad).filter((k) => userScratchpad[k].trim()).length}{" "}
                / {allCurrentExamParts.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {allCurrentExamParts.map(({ part, globalIndex }) => {
                const isActive = globalIndex === simActiveQuestionIndex;
                const isAnswered =
                  !!userSelectedOptions[part.id] ||
                  (!!userScratchpad[part.id] && userScratchpad[part.id].trim().length > 0);
                const isFlagged = !!flaggedQuestions[part.id];

                let bgClass = "bg-slate-950/80 border-slate-800 text-slate-400";
                if (isActive)
                  bgClass = "bg-indigo-600 border-indigo-400 text-white ring-2 ring-indigo-400";
                else if (isFlagged)
                  bgClass = "bg-amber-950/80 border-amber-500 text-amber-300";
                else if (isAnswered)
                  bgClass = "bg-emerald-950/70 border-emerald-500 text-emerald-300";

                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setSimActiveQuestionIndex(globalIndex)}
                    aria-label={`Jump to Part ${part.partNumber}`}
                    className={`w-10 h-10 rounded-lg border text-xs font-mono font-bold flex items-center justify-center transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${bgClass}`}
                  >
                    <span>{part.partNumber}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question in Simulation */}
          {allCurrentExamParts[simActiveQuestionIndex] &&
            (() => {
              const { group, part, globalIndex } =
                allCurrentExamParts[simActiveQuestionIndex];
              const isFlagged = !!flaggedQuestions[part.id];
              const isRevealed = !!revealedSolutions[part.id];
              const userChoice = userSelectedOptions[part.id];

              return (
                <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="px-2.5 py-1 rounded bg-indigo-600 text-white font-mono text-xs font-bold">
                        Q{group.questionNumber} &bull; Part {part.partNumber}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        ({part.points || 2.5} Marks)
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFlagQuestion(part.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                        isFlagged
                          ? "bg-amber-500 text-slate-950 border-amber-400"
                          : "bg-slate-800 border-slate-700 text-slate-300"
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{isFlagged ? "Flagged" : "Flag for Review"}</span>
                    </button>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white">{part.title}</h3>

                  <div className="text-[15px] sm:text-base text-slate-200 leading-[1.65] font-sans p-4 rounded-xl bg-slate-950/80 border border-slate-800/80">
                    <MathView math={part.prompt} />
                  </div>

                  {part.diagramType && <ExamPhysicsDiagram type={part.diagramType} />}

                  {part.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {part.options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(part.id, opt.id)}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-mono transition-colors flex items-center gap-2.5 min-w-0 ${
                            userChoice === opt.id
                              ? "bg-indigo-600/30 border-indigo-500 text-white ring-1 ring-indigo-500"
                              : "bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-800/60"
                          }`}
                        >
                          <span className="w-6 h-6 rounded bg-slate-800 text-slate-200 flex items-center justify-center font-bold text-xs shrink-0">
                            {opt.id}
                          </span>
                          <span className="break-words">{opt.text}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1.5 pt-1">
                    <label className="text-xs font-mono font-bold text-slate-400 block">
                      STUDENT STEP DERIVATION &amp; SCRATCHPAD:
                    </label>
                    <textarea
                      value={userScratchpad[part.id] || ""}
                      onChange={(e) =>
                        setUserScratchpad({ ...userScratchpad, [part.id]: e.target.value })
                      }
                      placeholder="Type your derivation steps and intermediate values here..."
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-sm font-mono text-slate-200 placeholder-slate-600 focus:border-indigo-500 focus:outline-none min-h-[100px]"
                    />
                  </div>

                  {/* Navigation */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-800/80">
                    <button
                      type="button"
                      disabled={globalIndex === 0}
                      onClick={() => setSimActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold disabled:opacity-40 min-h-[40px]"
                    >
                      &larr; Previous
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSolutionReveal(part.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-600/60 font-mono text-xs font-bold min-h-[40px]"
                      >
                        {isRevealed ? "Hide Solution" : "Model Answer"}
                      </button>

                      <button
                        type="button"
                        disabled={globalIndex === allCurrentExamParts.length - 1}
                        onClick={() =>
                          setSimActiveQuestionIndex((prev) =>
                            Math.min(allCurrentExamParts.length - 1, prev + 1)
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold disabled:opacity-40 min-h-[40px]"
                      >
                        Next &rarr;
                      </button>
                    </div>
                  </div>

                  {isRevealed && (
                    <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/40 space-y-2.5">
                      <div className="text-xs sm:text-sm font-mono font-bold text-emerald-400 overflow-x-auto">
                        MODEL ANSWER:{" "}
                        <span className="text-emerald-200">
                          <MathView math={part.modelAnswer.finalAnswer} />
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {part.modelAnswer.steps.map((st, sI) => (
                          <div key={sI} className="text-sm font-sans text-slate-300 leading-relaxed">
                            <strong className="text-slate-100">{st.title}:</strong> {st.explanation}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
        </div>
      )}

      {/* 3. CROSS-YEAR TOPIC DRILL */}
      {activeSection === "topic-browser" && (
        <div className="space-y-5">
          <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-white text-base sm:text-lg">
                  Curricular Topic Drill
                </h2>
                <p className="text-xs text-slate-400 font-mono">
                  Filter and practice specific question types across all exam sessions.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search keywords in questions..."
                  aria-label="Search keywords in exam questions"
                  className="bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-10 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-full sm:w-64 min-h-[44px]"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear exam search"
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { id: "all", label: "All Questions" },
                { id: "photoelectric", label: "Photoelectric Effect" },
                { id: "compton", label: "Compton Scattering" },
                { id: "blackbody", label: "Blackbody & Planck" },
                { id: "schrodinger", label: "Schrödinger & Wells" },
                { id: "tunneling", label: "Barrier Tunneling" },
                { id: "atomic", label: "Atomic & Bohr" },
                { id: "relativity", label: "Special Relativity" },
              ].map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicFilter(topic.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors ${
                    selectedTopicFilter === topic.id
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "bg-slate-950/80 border border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {topic.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-xs font-mono text-slate-400 tabular-nums px-1 sm:px-0">
              Showing <strong className="text-amber-400">{filteredTopicParts.length}</strong>{" "}
              matching questions:
            </div>

            <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl divide-y divide-slate-800/70">
              {filteredTopicParts.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <p className="text-sm text-slate-300 font-medium">
                    No exam questions matched your topic or search query.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopicFilter("all");
                      setSearchTerm("");
                    }}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    Reset Topic Filters
                  </button>
                </div>
              ) : (
                filteredTopicParts.map(({ exam, group, part }) => {
                  const isRevealed = revealedSolutions[part.id] ?? false;

                  return (
                    <div key={`${exam.id}-${part.id}`} className="p-4 sm:p-5 space-y-3 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-2.5">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-mono font-bold tabular-nums">
                            {exam.academicYear} &bull; {exam.semester}
                          </span>
                          <span className="text-xs font-mono text-slate-400 tabular-nums">
                            Q{group.questionNumber} ({part.partNumber})
                          </span>
                          <span className="text-sm font-bold text-white">{part.title}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSolutionReveal(part.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 font-mono text-xs transition-colors shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          {isRevealed ? "Hide Solution" : "Show Solution"}
                        </button>
                      </div>

                      <div className="text-[15px] sm:text-base text-slate-200 leading-[1.65] font-sans">
                        <MathView math={part.prompt} />
                      </div>

                      {part.diagramType && <ExamPhysicsDiagram type={part.diagramType} />}

                      {isRevealed && (
                        <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-2.5">
                          <div className="text-xs sm:text-sm font-mono text-emerald-300 font-bold overflow-x-auto">
                            MODEL ANSWER: <MathView math={part.modelAnswer.finalAnswer} />
                          </div>
                          <div className="space-y-1.5 pt-1">
                            {part.modelAnswer.steps.map((s, i) => (
                              <div
                                key={i}
                                className="text-sm text-slate-300 font-sans leading-relaxed"
                              >
                                <span className="font-mono text-indigo-300 font-bold">
                                  {s.title}:
                                </span>{" "}
                                {s.explanation}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. LECTURE TRANSCRIPTS */}
      {activeSection === "lecture-notes" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {COURSE_LECTURE_PAGES.map((page) => (
              <button
                key={page.pageNumber}
                type="button"
                onClick={() => setActivePageNumber(page.pageNumber)}
                className={`p-3 rounded-xl border text-left font-mono transition-colors min-w-0 ${
                  page.pageNumber === activePageNumber
                    ? "bg-indigo-600 text-white border-indigo-400"
                    : "bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                <div className="text-xs opacity-75 tabular-nums">Page {page.pageNumber}</div>
                <div className="text-xs font-bold truncate">{page.title}</div>
              </button>
            ))}
          </div>

          {currentPage && (
            <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 space-y-4">
              <div className="border-b border-slate-800/80 pb-3">
                <span className="text-xs font-mono text-indigo-400 tabular-nums">
                  CHAPTER: {currentPage.chapter} &bull; PAGE {currentPage.pageNumber}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {currentPage.title}
                </h2>
              </div>

              <div className="space-y-4 text-slate-300 text-[15px] sm:text-base leading-[1.65]">
                <p className="font-sans text-slate-200">{currentPage.summaryText}</p>

                {currentPage.keyEquations && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-800/60">
                    <div className="text-xs font-mono font-bold text-cyan-400">
                      KEY EQUATIONS
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentPage.keyEquations.map((eq, eqIdx) => (
                        <div
                          key={eqIdx}
                          className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 font-mono text-xs min-w-0 overflow-x-auto"
                        >
                          <MathView math={eq.latex} className="text-cyan-300" />
                          <div className="text-xs text-slate-400 font-sans mt-1 leading-relaxed">
                            {eq.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentPage.crucialTakeaways && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-600/30 space-y-1.5 text-sm">
                    <div className="text-emerald-400 font-bold font-mono text-xs">
                      CRUCIAL EXAM TAKEAWAYS:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 leading-relaxed">
                      {currentPage.crucialTakeaways.map((t, tIdx) => (
                        <li key={tIdx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. COMPARISON MATRIX */}
      {activeSection === "matrix" && (
        <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <h2 className="text-lg font-bold text-white">
              Photoelectric Effect vs. Compton Effect Comparison Matrix
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Comprehensive physical differences according to Modern Academy curriculum.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300 border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/80 font-mono text-indigo-300">
                  <th className="p-3 font-bold">Criterion</th>
                  <th className="p-3 font-bold">Photoelectric Effect</th>
                  <th className="p-3 font-bold">Compton Effect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {PHOTOELECTRIC_VS_COMPTON_TABLE.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-indigo-400 bg-slate-950/30">
                      {item.criterion}
                    </td>
                    <td className="p-3 leading-relaxed">{item.photoelectric}</td>
                    <td className="p-3 leading-relaxed">{item.compton}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
