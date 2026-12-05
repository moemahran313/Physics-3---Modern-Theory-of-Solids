import { useState, useEffect, useCallback, useRef } from "react";
import { NavMode, ChapterId } from "./types";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { SheetQuickSwitcher } from "./components/SheetQuickSwitcher";
import { SheetsMasterclassView } from "./components/SheetsMasterclassView";
import { ChapterExamArena } from "./components/ChapterExamArena";
import { VideoTheater } from "./components/VideoTheater";
import { GlobalEquationsView } from "./components/GlobalEquationsView";
import { CommandTerminal } from "./components/CommandTerminal";
import { PhysicsVisualizer } from "./components/PhysicsVisualizer";
import { FlashcardsDeck } from "./components/FlashcardsDeck";
import { ConstantsModal } from "./components/ConstantsModal";
import { OfficialDocumentsViewer } from "./components/OfficialDocumentsViewer";
import { PromptDirectory } from "./components/PromptDirectory";
import { ScientificCalculator } from "./components/ScientificCalculator";
import { OfflineIndicator } from "./components/OfflineIndicator";
import {
  SHEET_1_MASTERCLASS,
  SHEET_2_MASTERCLASS,
  SHEET_3_MASTERCLASS,
  SHEET_4_MASTERCLASS,
} from "./lib/reflibData";

interface ParsedHashRoute {
  tab: NavMode;
  item?: string | null;
  ch?: ChapterId;
  examTrack?: "chapter" | "mocks";
  labMode?: "visualizer" | "sandboxes";
  recallMode?: "cards" | "mnemonics";
}

const VALID_TABS: NavMode[] = [
  "sheet-1",
  "sheet-2",
  "sheet-3",
  "sheet-4",
  "chapter-exam",
  "global-equations",
  "visualizer",
  "videos",
  "official-docs",
  "flashcards",
  "terminal",
  "prompts",
];

const VALID_CHAPTERS: ChapterId[] = ["ch1", "ch2", "ch3", "ch4"];

function resolveRouteString(
  rawRoute: string,
  params?: URLSearchParams
): ParsedHashRoute {
  const cleaned = rawRoute.replace(/^#?\/?/, "").trim().toLowerCase();
  const chParam = params?.get("ch") as ChapterId | null;
  const ch = chParam && VALID_CHAPTERS.includes(chParam) ? chParam : undefined;
  const item = params?.get("item") || null;
  const trackParam = params?.get("track") === "mocks" ? "mocks" : undefined;
  const labParam = params?.get("mode") === "sandboxes" ? "sandboxes" : undefined;
  const recallParam =
    params?.get("mode") === "mnemonics" ? "mnemonics" : undefined;

  if (VALID_TABS.includes(cleaned as NavMode)) {
    return {
      tab: cleaned as NavMode,
      item,
      ch,
      examTrack: trackParam,
      labMode: labParam,
      recallMode: recallParam,
    };
  }

  // Graceful aliases for removed/merged legacy routes
  switch (cleaned) {
    case "cramming-arena":
      return { tab: "chapter-exam", examTrack: "mocks", ch, item };
    case "exam-trainer":
      return { tab: "chapter-exam", examTrack: "chapter", ch, item };
    case "sandboxes":
    case "lab-analyzer":
      return { tab: "visualizer", labMode: "sandboxes", item };
    case "mnemonics":
      return { tab: "flashcards", recallMode: "mnemonics", item };
    case "curriculum":
    case "derivations":
    case "overview":
    case "":
    default:
      return { tab: "sheet-1", item };
  }
}

function parseWindowHash(): ParsedHashRoute {
  if (typeof window === "undefined") {
    return { tab: "sheet-1" };
  }
  const rawHash = window.location.hash || "";
  if (!rawHash || rawHash === "#" || rawHash === "#/") {
    return { tab: "sheet-1" };
  }
  const [pathPart, queryPart] = rawHash.split("?");
  const params = new URLSearchParams(queryPart || "");
  return resolveRouteString(pathPart, params);
}

function buildHashUrl(route: ParsedHashRoute): string {
  const params = new URLSearchParams();
  if (route.item) params.set("item", route.item);
  if (route.tab === "chapter-exam") {
    if (route.examTrack === "mocks") {
      params.set("track", "mocks");
    } else if (route.ch) {
      params.set("ch", route.ch);
    }
  } else if (route.tab === "visualizer" && route.labMode === "sandboxes") {
    params.set("mode", "sandboxes");
  } else if (route.tab === "flashcards" && route.recallMode === "mnemonics") {
    params.set("mode", "mnemonics");
  }
  const qs = params.toString();
  return `#/${route.tab}${qs ? `?${qs}` : ""}`;
}

export function App() {
  const initialRoute = parseWindowHash();

  const [currentTab, setCurrentTab] = useState<NavMode>(initialRoute.tab);
  const [deepLinkItemId, setDeepLinkItemId] = useState<string | null>(
    initialRoute.item || null
  );
  const [examChapterId, setExamChapterId] = useState<ChapterId>(
    initialRoute.ch || "ch1"
  );
  const [examTrack, setExamTrack] = useState<"chapter" | "mocks">(
    initialRoute.examTrack || "chapter"
  );
  const [labMode, setLabMode] = useState<"visualizer" | "sandboxes">(
    initialRoute.labMode || "visualizer"
  );
  const [recallMode, setRecallMode] = useState<"cards" | "mnemonics">(
    initialRecallMode(initialRoute.recallMode)
  );

  const [isConstantsOpen, setIsConstantsOpen] = useState<boolean>(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState<boolean>(false);
  const [activeCommand, setActiveCommand] = useState<string>("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [sheetSwitcherPulse, setSheetSwitcherPulse] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToTopSmooth = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigateTo = useCallback(
    (
      target: NavMode | string,
      options?: {
        focusItemId?: string | null;
        ch?: ChapterId;
        examTrack?: "chapter" | "mocks";
        labMode?: "visualizer" | "sandboxes";
        recallMode?: "cards" | "mnemonics";
        skipHistory?: boolean;
      }
    ) => {
      const resolved = resolveRouteString(String(target));
      const nextTab = resolved.tab;
      const nextItem =
        options?.focusItemId !== undefined
          ? options.focusItemId
          : resolved.item || null;
      const nextCh = options?.ch || resolved.ch;
      const nextExamTrack =
        options?.examTrack || resolved.examTrack || "chapter";
      const nextLabMode = options?.labMode || resolved.labMode || "visualizer";
      const nextRecallMode =
        options?.recallMode || resolved.recallMode || "cards";

      setCurrentTab(nextTab);
      setDeepLinkItemId(nextItem);
      if (nextCh) setExamChapterId(nextCh);
      if (nextTab === "chapter-exam") setExamTrack(nextExamTrack);
      if (nextTab === "visualizer") setLabMode(nextLabMode);
      if (nextTab === "flashcards") setRecallMode(nextRecallMode);

      if (!options?.skipHistory && typeof window !== "undefined") {
        const nextHash = buildHashUrl({
          tab: nextTab,
          item: nextItem,
          ch: nextCh,
          examTrack: nextTab === "chapter-exam" ? nextExamTrack : undefined,
          labMode: nextTab === "visualizer" ? nextLabMode : undefined,
          recallMode: nextTab === "flashcards" ? nextRecallMode : undefined,
        });
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, "", nextHash);
        }
      }

      if (!nextItem) {
        scrollToTopSmooth();
      }
    },
    [scrollToTopSmooth]
  );

  // Sync browser Back / Forward & direct hash edits
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseWindowHash();
      setCurrentTab(parsed.tab);
      setDeepLinkItemId(parsed.item || null);
      if (parsed.ch) setExamChapterId(parsed.ch);
      if (parsed.examTrack) setExamTrack(parsed.examTrack);
      if (parsed.labMode) setLabMode(parsed.labMode);
      if (parsed.recallMode) setRecallMode(parsed.recallMode);
    };

    window.addEventListener("hashchange", handleHashChange);
    // Ensure clean initial hash if empty
    if (!window.location.hash) {
      window.history.replaceState(null, "", buildHashUrl(initialRoute));
    }
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleOpenTerminalWithTopic = (topicTitle: string) => {
    setActiveCommand(
      topicTitle.startsWith("/") ? topicTitle : `/lecture ${topicTitle}`
    );
    navigateTo("terminal");
  };

  const handleSheetTabRetap = () => {
    scrollToTopSmooth();
    setSheetSwitcherPulse(true);
    window.setTimeout(() => setSheetSwitcherPulse(false), 1200);
  };

  const isSheetTab = currentTab.startsWith("sheet-");

  return (
    <div className="app-shell-root h-dvh bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200 overflow-hidden">
      {/* Offline Status Indicator */}
      <OfflineIndicator />

      {/* App Shell with Left Sidebar & Main Workspace */}
      <div className="app-shell-body flex flex-1 min-h-0 overflow-hidden">
        {/* Sleek RefLib Left Sidebar (Slide-over drawer on mobile, collapsible on desktop) */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={(tab) => navigateTo(tab)}
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onOpenTerminalDrawer={() => {
            setActiveCommand("/help");
            navigateTo("terminal");
            setIsMobileMenuOpen(false);
          }}
        />

        {/* Right Main Column (single scroll container for reliable sticky header) */}
        <div
          ref={scrollContainerRef}
          className="app-scroll-container flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden"
        >
          {/* Header with Global Instant Search & Quick Tools */}
          <Header
            currentTab={currentTab}
            onSelectTab={(tab, focusItemId) =>
              navigateTo(tab, { focusItemId: focusItemId ?? null })
            }
            onOpenConstants={() => setIsConstantsOpen(true)}
            onOpenCalculator={() => setIsCalculatorOpen((prev) => !prev)}
            collapsedSidebar={isSidebarCollapsed}
            onToggleSidebar={() => {
              if (window.innerWidth < 768) {
                setIsMobileMenuOpen((prev) => !prev);
              } else {
                setIsSidebarCollapsed((prev) => !prev);
              }
            }}
          />

          {/* Main Content Workspace */}
          <main className="relative flex-1 min-w-0 px-3 py-3 sm:px-6 sm:py-6 lg:px-8 max-w-7xl w-full mx-auto pb-6 md:pb-8">
            {/* Quick 1-tap sheet switcher */}
            {isSheetTab && (
              <SheetQuickSwitcher
                currentTab={currentTab}
                onSelectTab={(tab) => navigateTo(tab)}
                highlightPulse={sheetSwitcherPulse}
              />
            )}

            {/* Sheet 1: Quantum & Thermal */}
            {currentTab === "sheet-1" && (
              <SheetsMasterclassView
                sheet={SHEET_1_MASTERCLASS}
                focusItemId={deepLinkItemId}
                onOpenConstants={() => setIsConstantsOpen(true)}
                onOpenCalculator={() => setIsCalculatorOpen(true)}
                onOpenExamTrainer={() =>
                  navigateTo("chapter-exam", { examTrack: "mocks" })
                }
                onOpenChapterExam={(chId) =>
                  navigateTo("chapter-exam", { ch: chId, examTrack: "chapter" })
                }
              />
            )}

            {/* Sheet 2: Wave Mechanics */}
            {currentTab === "sheet-2" && (
              <SheetsMasterclassView
                sheet={SHEET_2_MASTERCLASS}
                focusItemId={deepLinkItemId}
                onOpenConstants={() => setIsConstantsOpen(true)}
                onOpenCalculator={() => setIsCalculatorOpen(true)}
                onOpenExamTrainer={() =>
                  navigateTo("chapter-exam", { examTrack: "mocks" })
                }
                onOpenChapterExam={(chId) =>
                  navigateTo("chapter-exam", { ch: chId, examTrack: "chapter" })
                }
              />
            )}

            {/* Sheet 3: Atomic Physics */}
            {currentTab === "sheet-3" && (
              <SheetsMasterclassView
                sheet={SHEET_3_MASTERCLASS}
                focusItemId={deepLinkItemId}
                onOpenConstants={() => setIsConstantsOpen(true)}
                onOpenCalculator={() => setIsCalculatorOpen(true)}
                onOpenExamTrainer={() =>
                  navigateTo("chapter-exam", { examTrack: "mocks" })
                }
                onOpenChapterExam={(chId) =>
                  navigateTo("chapter-exam", { ch: chId, examTrack: "chapter" })
                }
              />
            )}

            {/* Sheet 4: Special Relativity */}
            {currentTab === "sheet-4" && (
              <SheetsMasterclassView
                sheet={SHEET_4_MASTERCLASS}
                focusItemId={deepLinkItemId}
                onOpenConstants={() => setIsConstantsOpen(true)}
                onOpenCalculator={() => setIsCalculatorOpen(true)}
                onOpenExamTrainer={() =>
                  navigateTo("chapter-exam", { examTrack: "mocks" })
                }
                onOpenChapterExam={(chId) =>
                  navigateTo("chapter-exam", { ch: chId, examTrack: "chapter" })
                }
              />
            )}

            {/* Unified Chapter Exams & 10 Timed Mock Exams Hub */}
            {currentTab === "chapter-exam" && (
              <ChapterExamArena
                initialChapterId={examChapterId}
                initialTrack={examTrack}
                onOpenConstants={() => setIsConstantsOpen(true)}
                onOpenCalculator={() => setIsCalculatorOpen(true)}
                onNavigateToSheet={(sheetNum) =>
                  navigateTo(`sheet-${sheetNum}` as NavMode)
                }
              />
            )}

            {/* Video Theater: 10 YouTube Lectures */}
            {currentTab === "videos" && (
              <VideoTheater focusItemId={deepLinkItemId} />
            )}

            {/* Global Equations Master Cheatsheet */}
            {currentTab === "global-equations" && (
              <GlobalEquationsView
                focusItemId={deepLinkItemId}
                onOpenConstants={() => setIsConstantsOpen(true)}
              />
            )}

            {/* Unified Study Recall: Flashcards + Mnemonics */}
            {currentTab === "flashcards" && (
              <FlashcardsDeck initialRecallMode={recallMode} />
            )}

            {/* Unified Interactive Physics Lab: Visualizer + 7 Boundary Sandboxes */}
            {currentTab === "visualizer" && (
              <PhysicsVisualizer
                initialLabMode={labMode}
                onOpenTerminalWithCommand={(cmd) => {
                  setActiveCommand(cmd);
                  navigateTo("terminal");
                }}
              />
            )}

            {/* Official Papers & Archives */}
            {currentTab === "official-docs" && (
              <OfficialDocumentsViewer
                onOpenTerminalWithTopic={handleOpenTerminalWithTopic}
              />
            )}

            {/* AI Physics Tutor Terminal */}
            {currentTab === "terminal" && (
              <CommandTerminal
                initialCommand={activeCommand}
                onExecuteCommandNavigation={(target) => navigateTo(target)}
              />
            )}

            {/* Developer Prompt Studio (Discrete Footer Link) */}
            {currentTab === "prompts" && (
              <PromptDirectory
                onNavigateToTab={(tab) => navigateTo(tab)}
              />
            )}
          </main>

          {/* Footer */}
          <footer className="print:hidden bg-slate-950/90 border-t border-slate-900 pt-3 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:py-3 px-4 sm:px-6 text-xs text-slate-400 font-mono flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="truncate text-center sm:text-left">
              Physics 3 RefLib • Modern Academy
            </span>
            <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
              <span>ELCn114</span>
              <span>Lectures 1–10</span>
              <span>@mhdmahran</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile Native Bottom Navigation Bar */}
      <MobileBottomNav
        currentTab={currentTab}
        onSelectTab={(tab) => navigateTo(tab)}
        onOpenMenu={() => setIsMobileMenuOpen(true)}
        onSheetTabRetap={handleSheetTabRetap}
      />

      {/* Mandatory Physical Constants Modal */}
      <ConstantsModal
        isOpen={isConstantsOpen}
        onClose={() => setIsConstantsOpen(false)}
      />

      {/* Global Scientific Quantum Calculator Modal */}
      {isCalculatorOpen && (
        <ScientificCalculator
          floating={true}
          onClose={() => setIsCalculatorOpen(false)}
        />
      )}
    </div>
  );
}

function initialRecallMode(
  mode: "cards" | "mnemonics" | undefined
): "cards" | "mnemonics" {
  return mode === "mnemonics" ? "mnemonics" : "cards";
}

export default App;
