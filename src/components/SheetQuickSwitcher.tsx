import React from "react";
import { NavMode } from "../types";

interface SheetQuickSwitcherProps {
  currentTab: NavMode;
  onSelectTab: (tab: NavMode) => void;
  highlightPulse?: boolean;
}

export const SheetQuickSwitcher: React.FC<SheetQuickSwitcherProps> = ({
  currentTab,
  onSelectTab,
  highlightPulse = false,
}) => {
  const sheets = [
    { id: "sheet-1" as NavMode, num: "1", title: "Quantum" },
    { id: "sheet-2" as NavMode, num: "2", title: "Waves" },
    { id: "sheet-3" as NavMode, num: "3", title: "Atomic" },
    { id: "sheet-4" as NavMode, num: "4", title: "Relativity" },
  ];

  return (
    <div id="sheet-quick-switcher" className="w-full mb-3.5">
      <div
        className={`grid grid-cols-4 gap-1.5 p-1 bg-slate-900/90 border rounded-2xl shadow-sm transition-all ${
          highlightPulse ? "border-cyan-400 ring-2 ring-cyan-500/40" : "border-slate-800/80"
        }`}
      >
        {sheets.map((s) => {
          const isActive = currentTab === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectTab(s.id)}
              className={`py-1.5 px-1 sm:py-2 sm:px-2.5 rounded-xl transition-all flex flex-col items-center justify-center gap-0.5 text-center active:scale-95 min-h-[44px] ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25 border border-indigo-400/40"
                  : "bg-slate-950/60 hover:bg-slate-800/70 text-slate-400 hover:text-slate-100 border border-transparent"
              }`}
              aria-label={`Go to Sheet ${s.num}: ${s.title}`}
            >
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span
                  className={`w-4 h-4 rounded-full text-[11px] font-bold font-mono tabular-nums flex items-center justify-center ${
                    isActive ? "bg-white text-indigo-700" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {s.num}
                </span>
                <span className="text-xs font-semibold whitespace-nowrap">
                  <span className="sm:hidden">S{s.num}</span>
                  <span className="hidden sm:inline">Sheet {s.num}</span>
                </span>
              </div>
              <span
                className={`text-[11px] sm:text-xs truncate max-w-full font-medium ${
                  isActive ? "text-indigo-100" : "text-slate-400"
                }`}
              >
                {s.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

