import React, { useState, useEffect, useCallback, useRef } from "react";
import { FLASHCARDS } from "../lib/curriculumData";
import { Flashcard } from "../types";
import { MathView } from "./MathView";
import { MnemonicsDeck } from "./MnemonicsDeck";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { 
  BrainCircuit,
  Layers, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle, 
  Shuffle,
  Eye,
  EyeOff,
  Award,
  Keyboard,
} from "lucide-react";

interface LeitnerState {
  box: number; // 1 to 5
  nextReviewDate: number; // timestamp
  consecutiveCorrect: number;
}

interface FlashcardsDeckProps {
  initialRecallMode?: "cards" | "mnemonics";
}

export const FlashcardsDeck: React.FC<FlashcardsDeckProps> = ({
  initialRecallMode = "cards",
}) => {
  const [recallMode, setRecallMode] = useState<"cards" | "mnemonics">(initialRecallMode);

  useEffect(() => {
    if (initialRecallMode) {
      setRecallMode(initialRecallMode);
    }
  }, [initialRecallMode]);

  const [selectedChapter, setSelectedChapter] = useState<string>("all");
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isClozeMode, setIsClozeMode] = useState<boolean>(false);
  const [shuffledCards, setShuffledCards] = useState<Flashcard[]>(FLASHCARDS);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number; inScrollable: boolean } | null>(null);
  const didSwipeRef = useRef<boolean>(false);
  
  // Leitner spaced-repetition progress map: cardId -> LeitnerState
  const [leitnerMap, setLeitnerMap] = useLocalStorage<Record<string, LeitnerState>>(
    "flashcards_leitner_boxes_v2",
    {}
  );

  const [filterMode, setFilterMode] = useState<"all" | "due" | "mastered">("all");

  // Filter cards by chapter and review status
  const filteredCards = shuffledCards.filter((c) => {
    const matchesChapter = selectedChapter === "all" || c.chapterId === selectedChapter;
    if (!matchesChapter) return false;

    const state = leitnerMap[c.id];
    const isMastered = state?.box >= 4;
    const isDue = !state || state.nextReviewDate <= Date.now();

    if (filterMode === "due") return isDue;
    if (filterMode === "mastered") return isMastered;
    return true;
  });

  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, filteredCards.length - 1));
  const activeCard: Flashcard | undefined = filteredCards[safeIndex];

  const currentLeitner = (activeCard && leitnerMap[activeCard.id]) || {
    box: 1,
    nextReviewDate: 0,
    consecutiveCorrect: 0,
  };

  // Grade card according to Leitner spaced-repetition
  const handleGradeCard = useCallback((grade: 1 | 2 | 3 | 4) => {
    if (!activeCard) return;

    let newBox = currentLeitner.box;
    let daysToAdd = 1;

    if (grade === 1) {
      // Again: Reset to Box 1
      newBox = 1;
      daysToAdd = 0.5; // Review today
    } else if (grade === 2) {
      // Hard: Keep in current box or Box 1
      newBox = Math.max(1, currentLeitner.box);
      daysToAdd = 1;
    } else if (grade === 3) {
      // Good: Advance 1 box
      newBox = Math.min(5, currentLeitner.box + 1);
      daysToAdd = newBox === 2 ? 2 : newBox === 3 ? 4 : newBox === 4 ? 7 : 14;
    } else if (grade === 4) {
      // Easy: Advance 2 boxes
      newBox = Math.min(5, currentLeitner.box + 2);
      daysToAdd = newBox === 3 ? 4 : newBox === 4 ? 7 : 14;
    }

    const nextReview = Date.now() + daysToAdd * 24 * 60 * 60 * 1000;

    setLeitnerMap((prev) => ({
      ...prev,
      [activeCard.id]: {
        box: newBox,
        nextReviewDate: nextReview,
        consecutiveCorrect: grade >= 3 ? currentLeitner.consecutiveCorrect + 1 : 0,
      },
    }));

    // Auto flip back and go to next card
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev < filteredCards.length - 1 ? prev + 1 : 0));
    }, 150);
  }, [activeCard, currentLeitner, filteredCards.length, setLeitnerMap]);

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.min(filteredCards.length - 1, prev + 1));
  }, [filteredCards.length]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleShuffle = () => {
    const array = [...FLASHCARDS];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    setShuffledCards(array);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Keyboard navigation shortcuts (respect focused interactive controls)
  useEffect(() => {
    if (recallMode !== "cards") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "1") {
        e.preventDefault();
        handleGradeCard(1);
      } else if (e.key === "2") {
        e.preventDefault();
        handleGradeCard(2);
      } else if (e.key === "3") {
        e.preventDefault();
        handleGradeCard(3);
      } else if (e.key === "4") {
        e.preventDefault();
        handleGradeCard(4);
      } else if (e.key === "s" || e.key === "S") {
        handleShuffle();
      } else if (e.key === "c" || e.key === "C") {
        setIsClozeMode((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [recallMode, handleNext, handlePrev, handleGradeCard]);

  const handleCardTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const targetEl = e.target as HTMLElement | null;
    const scrollParent = targetEl?.closest(".overflow-x-auto") as HTMLElement | null;
    const inScrollable = Boolean(
      scrollParent && scrollParent.scrollWidth > scrollParent.clientWidth + 2
    );
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, inScrollable };
    didSwipeRef.current = false;
  };

  const handleCardTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.touches[0];
    if (!start || !touch) return;
    if (Math.abs(touch.clientX - start.x) > 12 || Math.abs(touch.clientY - start.y) > 12) {
      didSwipeRef.current = true;
    }
  };

  const handleCardTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch || start.inScrollable) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      didSwipeRef.current = true;
      if (dx < 0 && safeIndex < filteredCards.length - 1) {
        handleNext();
      } else if (dx > 0 && safeIndex > 0) {
        handlePrev();
      }
    }
  };

  const handleCardClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    const selection = typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection) return;
    setIsFlipped((prev) => !prev);
  };

  // Statistics
  const masteredCount = Object.values(leitnerMap).filter((s) => s.box >= 4).length;
  const learningCount = Object.values(leitnerMap).filter((s) => s.box >= 2 && s.box < 4).length;
  const newCount = FLASHCARDS.length - (masteredCount + learningCount);

  // Helper to mask cloze variables in equations
  const renderClozeEquation = (eq: string) => {
    if (!isClozeMode) return eq;
    // Mask common targets like h, \hbar, m_0, 8 m L^2, c^2, \lambda_c
    return eq
      .replace(/\\hbar/g, "\\boxed{?\\;}")
      .replace(/m_0 c/g, "\\boxed{?\\;}")
      .replace(/8 m L\^2/g, "\\boxed{?\\;}");
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Unified Study Recall Mode Switcher */}
      <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 w-full sm:w-fit gap-1">
        <button
          type="button"
          onClick={() => setRecallMode("cards")}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            recallMode === "cards"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
          <span>Leitner Flashcards</span>
        </button>
        <button
          type="button"
          onClick={() => setRecallMode("mnemonics")}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            recallMode === "mnemonics"
              ? "bg-amber-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          <span>Memory Mnemonics</span>
        </button>
      </div>

      {recallMode === "mnemonics" ? (
        <MnemonicsDeck />
      ) : (
        <>
      {/* 1. Header & Leitner Overview */}
      <div className="sm:bg-slate-900/70 sm:border sm:border-slate-800/80 sm:rounded-2xl sm:p-6 pb-4 border-b border-slate-800/80 sm:border-b">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400 mb-1.5">
              <span className="text-cyan-400 font-semibold">Leitner System</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>5-Box Spaced Repetition</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Active Recall</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Active Recall Quantum Flashcards
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Reinforce formulas, boundary limits, and conceptual traps with tactile flipping, cloze testing, and interval progression.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <button
              type="button"
              onClick={() => setShowKeyboardHelp(!showKeyboardHelp)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800/80 text-xs font-mono text-slate-300 transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              title="View Keyboard Hotkeys"
            >
              <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
              <span>Hotkeys</span>
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800/80 text-xs font-mono text-indigo-300 transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              title="Shuffle Cards"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              onClick={() => setIsClozeMode(!isClozeMode)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold transition-colors border min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isClozeMode
                  ? "bg-amber-500 text-slate-950 border-amber-400"
                  : "bg-slate-950/80 hover:bg-slate-800 text-amber-300 border-amber-500/30"
              }`}
              title="Mask key variables in equations to test memory"
            >
              {isClozeMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isClozeMode ? "Cloze: Active" : "Cloze Drill"}</span>
            </button>
          </div>
        </div>

        {/* Keyboard Hotkey Drawer */}
        {showKeyboardHelp && (
          <div className="mt-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs font-mono text-slate-300 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">Space</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">Enter</kbd> Flip</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">1</kbd> Again (10m)</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">2</kbd> Hard (1d)</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">3</kbd> Good (Box+1)</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">4</kbd> Easy (Box+2)</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">&larr;</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">&rarr;</kbd> Prev / Next</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">S</kbd> Shuffle</div>
            <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">C</kbd> Cloze</div>
          </div>
        )}

        {/* 5-Box Mastery Progress Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-2">
            <span className="text-slate-400">Box Retention Distribution</span>
            <span className="text-cyan-400 font-bold tabular-nums">
              {masteredCount} Mastered · {learningCount} Learning · {newCount} New
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2 text-center text-xs font-mono tabular-nums">
            {[1, 2, 3, 4, 5].map((boxNum) => {
              const countInBox = Object.values(leitnerMap).filter((s) => s.box === boxNum).length;
              const isCurrentBox = currentLeitner.box === boxNum;
              return (
                <div
                  key={boxNum}
                  className={`p-2 rounded-xl border transition-colors ${
                    isCurrentBox
                      ? "bg-indigo-600/25 border-indigo-400 text-white"
                      : "bg-slate-950/80 border-slate-800/80 text-slate-400"
                  }`}
                >
                  <div className="text-xs text-slate-400">Box {boxNum}</div>
                  <div className="text-sm font-bold text-white mt-0.5">{countInBox}</div>
                  <div className="text-xs text-slate-400 truncate">
                    {boxNum === 1 ? "1d" : boxNum === 2 ? "2d" : boxNum === 3 ? "4d" : boxNum === 4 ? "7d" : "14d"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-800/70 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400">Filter:</span>
            {[
              { id: "all", label: "All Cards" },
              { id: "due", label: "Due" },
              { id: "mastered", label: "Mastered" },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setFilterMode(id as any);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`px-3 py-2 rounded-lg transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  filterMode === id
                    ? "bg-cyan-600 text-white font-bold"
                    : "bg-slate-950/80 text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400">Chapter:</span>
            {["all", "ch1", "ch2", "ch3", "ch4"].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => {
                  setSelectedChapter(ch);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`px-3 py-2 rounded-lg transition-colors min-h-[44px] min-w-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  selectedChapter === ch
                    ? "bg-indigo-600 text-white font-bold"
                    : "bg-slate-950/80 text-slate-400 hover:text-slate-200"
                }`}
              >
                {ch === "all" ? "All" : ch.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. 3D FLIP CARD ARENA */}
      {/* ========================================================================= */}
      {activeCard ? (
        <div className="flex flex-col items-center justify-center space-y-4">
          {/* Card Container with Perspective + Touch Swipe */}
          <div
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={`Flashcard: ${activeCard.front.concept}. Press Enter or Space to flip.`}
            className="w-full max-w-2xl min-h-[340px] sm:min-h-[380px] cursor-pointer select-none touch-pan-y rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            style={{ perspective: "1200px" }}
            onTouchStart={handleCardTouchStart}
            onTouchMove={handleCardTouchMove}
            onTouchEnd={handleCardTouchEnd}
            onClick={handleCardClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
          >
            <div
              className={`w-full min-h-[340px] sm:min-h-[380px] rounded-2xl border transition-all duration-500 relative flex flex-col justify-between p-4 sm:p-8 ${
                isFlipped
                  ? "bg-slate-900/90 border-indigo-500/80"
                  : "bg-slate-900/70 border-slate-800/80 hover:border-slate-700"
              }`}
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* FRONT OF CARD */}
              <div
                className={`flex-1 flex flex-col justify-between min-w-0 ${isFlipped ? "hidden" : "flex"}`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-indigo-300 font-bold shrink-0">
                      {activeCard.chapterId.toUpperCase()} · Box {currentLeitner.box}
                    </span>
                    <span className="text-slate-400 font-medium truncate">{activeCard.front.concept}</span>
                  </div>
                  <div className="text-slate-400 text-xs flex items-center gap-1 shrink-0">
                    <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden sm:inline">Click or Space to Flip</span>
                    <span className="sm:hidden">Tap to flip</span>
                  </div>
                </div>

                <div className="py-6 sm:py-8 text-center space-y-5 min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-white max-w-lg mx-auto leading-relaxed">
                    {activeCard.front.prompt}
                  </h3>

                  {activeCard.front.latexSnippet && (
                    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-950/80 border border-slate-800/60 max-w-md mx-auto overflow-x-auto">
                      <MathView math={renderClozeEquation(activeCard.front.latexSnippet)} displayMode={true} />
                    </div>
                  )}

                  <p className="text-xs text-slate-400 font-mono">
                    {isClozeMode ? "Formulate the masked variable in your mind, then flip." : "Formulate the definition & governing formula, then flip."}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-400 border-t border-slate-800/70 pt-3">
                  <span>Card {safeIndex + 1} of {filteredCards.length}</span>
                  <span className="text-indigo-400">RefLib Physics 3</span>
                </div>
              </div>

              {/* BACK OF CARD (Flipped) */}
              <div
                className={`flex-1 flex flex-col justify-between min-w-0 ${isFlipped ? "flex" : "hidden"}`}
                style={{ transform: "rotateY(180deg)" }}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-emerald-400 font-bold truncate">
                    Model Answer · {activeCard.front.concept}
                  </span>
                  <span className="text-slate-400 text-xs shrink-0">Tap to flip back</span>
                </div>

                <div className="py-4 space-y-4 text-left min-w-0">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 uppercase font-bold block mb-1">
                      Physical Definition
                    </span>
                    <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed font-sans">
                      {activeCard.back.definition}
                    </p>
                  </div>

                  {activeCard.back.governingEquation && (
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/60 text-center overflow-x-auto">
                      <MathView math={activeCard.back.governingEquation} displayMode={true} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/70 text-xs font-mono">
                    <div className="min-w-0">
                      <span className="text-xs text-slate-400 block">Physical Limit:</span>
                      <span className="text-slate-200 font-semibold">{activeCard.back.physicalLimit}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs text-slate-400 block">SI Units:</span>
                      <span className="text-slate-200 font-semibold">{activeCard.back.siUnits}</span>
                    </div>
                  </div>

                  {activeCard.back.examWarning && (
                    <div className="pt-2 border-t border-rose-500/20 text-rose-300 text-sm flex items-start gap-2 leading-relaxed">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-mono text-xs uppercase mr-1">Exam Trap:</strong>
                        {activeCard.back.examWarning}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-400 border-t border-slate-800/70 pt-3">
                  <span>Card {safeIndex + 1} of {filteredCards.length}</span>
                  <span className="text-emerald-400 font-bold">Grade recall below ↓</span>
                </div>
              </div>
            </div>
          </div>

          {/* Response Grading Controls */}
          <div className="w-full max-w-2xl bg-slate-900/70 border border-slate-800/80 rounded-2xl p-4">
            <div className="text-xs font-mono text-slate-400 mb-3 text-center flex flex-wrap items-center justify-center gap-1.5">
              <span>How well did you recall this concept?</span>
              <span className="text-slate-500">(Swipe left/right to switch cards · Keys 1–4)</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleGradeCard(1)}
                className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-rose-950/60 border border-slate-800/80 hover:border-rose-500 text-slate-300 hover:text-rose-200 text-left transition-colors min-h-[64px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div className="flex items-center justify-between font-mono text-xs text-rose-400 mb-0.5 tabular-nums">
                  <span className="font-bold">[1] Again</span>
                  <span>10m</span>
                </div>
                <div className="text-xs font-semibold text-slate-200">Blank</div>
                <div className="text-xs text-slate-400 mt-0.5">Box 1</div>
              </button>

              <button
                type="button"
                onClick={() => handleGradeCard(2)}
                className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-amber-950/60 border border-slate-800/80 hover:border-amber-500 text-slate-300 hover:text-amber-200 text-left transition-colors min-h-[64px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div className="flex items-center justify-between font-mono text-xs text-amber-400 mb-0.5 tabular-nums">
                  <span className="font-bold">[2] Hard</span>
                  <span>1d</span>
                </div>
                <div className="text-xs font-semibold text-slate-200">With Effort</div>
                <div className="text-xs text-slate-400 mt-0.5">Keep Box</div>
              </button>

              <button
                type="button"
                onClick={() => handleGradeCard(3)}
                className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-indigo-950/60 border border-slate-800/80 hover:border-indigo-500 text-slate-300 hover:text-indigo-200 text-left transition-colors min-h-[64px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div className="flex items-center justify-between font-mono text-xs text-indigo-400 mb-0.5 tabular-nums">
                  <span className="font-bold">[3] Good</span>
                  <span>4d</span>
                </div>
                <div className="text-xs font-semibold text-slate-200">Correct</div>
                <div className="text-xs text-slate-400 mt-0.5">Box +1</div>
              </button>

              <button
                type="button"
                onClick={() => handleGradeCard(4)}
                className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-emerald-950/60 border border-slate-800/80 hover:border-emerald-500 text-slate-300 hover:text-emerald-200 text-left transition-colors min-h-[64px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div className="flex items-center justify-between font-mono text-xs text-emerald-400 mb-0.5 tabular-nums">
                  <span className="font-bold">[4] Easy</span>
                  <span>7d</span>
                </div>
                <div className="text-xs font-semibold text-slate-200">Instant</div>
                <div className="text-xs text-slate-400 mt-0.5">Box +2</div>
              </button>
            </div>

            {/* Previous / Flip / Next Nav */}
            <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-800/70 text-xs font-mono">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={handlePrev}
                className="flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-800/80 transition-colors min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFlipped(!isFlipped)}
                className="flex-1 sm:flex-none px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {isFlipped ? "Flip to Front" : "Flip to Answer"}
              </button>

              <button
                type="button"
                disabled={safeIndex >= filteredCards.length - 1}
                onClick={handleNext}
                className="flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-800/80 transition-colors min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/70 border border-slate-800/80 rounded-2xl p-8 text-center space-y-3">
          <Award className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">
            {filterMode === "due"
              ? "All Caught Up!"
              : filterMode === "mastered"
              ? "No Mastered Cards Yet"
              : "No Cards Match This Filter"}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {filterMode === "due"
              ? "Every card in this chapter filter is already reviewed for now."
              : filterMode === "mastered"
              ? "Grade cards as Good or Easy across sessions to promote them into Box 4–5 Mastery."
              : "No flashcards matched the selected chapter and status filter."}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterMode("all");
              setSelectedChapter("all");
            }}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Show All Cards
          </button>
        </div>
      )}
        </>
      )}
    </div>
  );
};
