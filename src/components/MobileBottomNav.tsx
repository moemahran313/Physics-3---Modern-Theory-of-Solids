import React, { useEffect, useState } from "react";
import { NavMode } from "../types";
import {
  FileText,
  ShieldCheck,
  FileSpreadsheet,
  Tv,
  Menu,
} from "lucide-react";

interface MobileBottomNavProps {
  currentTab: NavMode;
  onSelectTab: (tab: NavMode) => void;
  onOpenMenu: () => void;
  onSheetTabRetap?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenMenu,
  onSheetTabRetap,
}) => {
  const [isMathDockOpen, setIsMathDockOpen] = useState<boolean>(() =>
    typeof document !== "undefined" ? document.body.dataset.mathDockOpen === "true" : false
  );

  useEffect(() => {
    const handleDockChange = (event: Event) => {
      const custom = event as CustomEvent<{ open?: boolean }>;
      setIsMathDockOpen(Boolean(custom.detail?.open));
    };
    window.addEventListener("math-dock-change", handleDockChange);
    return () => window.removeEventListener("math-dock-change", handleDockChange);
  }, []);

  const isSheetTab = currentTab.startsWith("sheet-");
  const isMoreTab = [
    "visualizer",
    "flashcards",
    "official-docs",
    "terminal",
    "prompts",
  ].includes(currentTab);

  const getActiveSheetNumber = () => {
    switch (currentTab) {
      case "sheet-1": return "1";
      case "sheet-2": return "2";
      case "sheet-3": return "3";
      case "sheet-4": return "4";
      default: return "1";
    }
  };

  if (isMathDockOpen) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="mobile-bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/90 px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-2xl"
    >
      <div className="grid grid-cols-5 gap-1 items-center max-w-md mx-auto">
        {/* 1. Sheets Tab */}
        <button
          type="button"
          onClick={() => {
            if (!isSheetTab) {
              onSelectTab("sheet-1");
            } else {
              onSheetTabRetap?.();
            }
          }}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            isSheetTab
              ? "text-cyan-400 bg-cyan-500/10 font-semibold"
              : "text-slate-400 hover:text-slate-200 active:bg-slate-900"
          }`}
        >
          <div className="relative">
            <FileText className="w-5 h-5" />
            {isSheetTab && (
              <span className="absolute -top-1 -right-2 px-1 rounded-md bg-cyan-500 text-[10px] font-bold font-mono tabular-nums text-slate-950 leading-tight">
                {getActiveSheetNumber()}
              </span>
            )}
          </div>
          <span className="text-xs tracking-tight mt-0.5 whitespace-nowrap">
            {isSheetTab ? `Sheet ${getActiveSheetNumber()}` : "Sheets"}
          </span>
        </button>

        {/* 2. Exams & Mocks */}
        <button
          type="button"
          onClick={() => onSelectTab("chapter-exam")}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            currentTab === "chapter-exam"
              ? "text-indigo-300 bg-indigo-500/15 font-semibold"
              : "text-slate-400 hover:text-slate-200 active:bg-slate-900"
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span className="text-xs tracking-tight mt-0.5 whitespace-nowrap">
            Exams
          </span>
        </button>

        {/* 3. Global Equations */}
        <button
          type="button"
          onClick={() => onSelectTab("global-equations")}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            currentTab === "global-equations"
              ? "text-emerald-400 bg-emerald-500/10 font-semibold"
              : "text-slate-400 hover:text-slate-200 active:bg-slate-900"
          }`}
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span className="text-xs tracking-tight mt-0.5 whitespace-nowrap">
            Equations
          </span>
        </button>

        {/* 4. Video Lectures */}
        <button
          type="button"
          onClick={() => onSelectTab("videos")}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            currentTab === "videos"
              ? "text-red-400 bg-red-500/10 font-semibold"
              : "text-slate-400 hover:text-slate-200 active:bg-slate-900"
          }`}
        >
          <Tv className="w-5 h-5" />
          <span className="text-xs tracking-tight mt-0.5 whitespace-nowrap">
            Videos
          </span>
        </button>

        {/* 5. More Tools Drawer */}
        <button
          type="button"
          onClick={onOpenMenu}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all min-h-[48px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            isMoreTab
              ? "text-indigo-400 bg-indigo-500/10 font-semibold"
              : "text-slate-400 hover:text-slate-200 active:bg-slate-900"
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-xs tracking-tight mt-0.5 whitespace-nowrap">
            More
          </span>
        </button>
      </div>
    </nav>
  );
};
