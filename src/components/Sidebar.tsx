import React, { useRef } from "react";
import { NavMode } from "../types";
import { useModalFocusTrap } from "../hooks/useModalFocusTrap";
import { 
  FileText, 
  Layers, 
  Tv, 
  FileSpreadsheet, 
  Terminal, 
  ChevronLeft, 
  ChevronRight,
  ExternalLink,
  Atom,
  GraduationCap,
  Activity,
  X,
  Code2,
  ShieldCheck
} from "lucide-react";
import { PWAInstallButton } from "./PWAInstallButton";

interface SidebarProps {
  currentTab: NavMode;
  onSelectTab: (tab: NavMode) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenTerminalDrawer?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  onOpenTerminalDrawer,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const asideRef = useRef<HTMLElement>(null);

  useModalFocusTrap({
    isOpen: Boolean(isMobileOpen && onCloseMobile),
    containerRef: asideRef,
    onClose: onCloseMobile || (() => {}),
  });

  const handleItemClick = (tab: NavMode) => {
    onSelectTab(tab);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      <aside
        ref={asideRef}
        role={isMobileOpen ? "dialog" : undefined}
        aria-modal={isMobileOpen ? "true" : undefined}
        aria-label={isMobileOpen ? "Navigation menu" : "Primary navigation"}
        tabIndex={isMobileOpen ? -1 : undefined}
        className={`
          fixed inset-y-0 left-0 z-50 md:relative md:z-30 
          flex flex-col bg-slate-950 border-r border-slate-800 
          transition-all duration-300 select-none 
          w-72 max-w-[85vw] focus:outline-none
          ${isMobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"} 
          ${collapsed ? "md:w-16" : "md:w-64 lg:w-72"} 
          shrink-0
        `}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          {(!collapsed || isMobileOpen) && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-600/30 shrink-0">
                <Atom className="w-5 h-5 text-cyan-300" />
              </div>
              <div className="truncate">
                <span className="font-bold text-sm tracking-tight text-white block truncate">
                  Physics 3 RefLib
                </span>
                <span className="text-xs text-slate-400 font-mono block truncate">
                  ELCn114 Modern Academy
                </span>
              </div>
            </div>
          )}

          {collapsed && !isMobileOpen && (
            <div className="w-full flex justify-center">
              <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
                <Atom className="w-5 h-5 text-cyan-300" />
              </div>
            </div>
          )}

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden md:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            aria-label="Close navigation drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav List */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-5">
          {/* Category 1: Tutorial Sheets */}
          <div>
            {(!collapsed || isMobileOpen) && (
              <div className="px-3 mb-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono flex items-center justify-between">
                <span>Tutorial Sheets</span>
                <span className="text-slate-500 font-normal">Ch. 1–4</span>
              </div>
            )}
            <div className="space-y-1">
              <SidebarItem
                active={currentTab === "sheet-1"}
                onClick={() => handleItemClick("sheet-1")}
                icon={<FileText className="w-4 h-4 text-cyan-400" />}
                label="Sheet 1: Quantum & Thermal"
                shortLabel="S1"
                subtitle="Blackbody & Photoelectric"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "sheet-2"}
                onClick={() => handleItemClick("sheet-2")}
                icon={<FileText className="w-4 h-4 text-sky-400" />}
                label="Sheet 2: Wave Mechanics"
                shortLabel="S2"
                subtitle="Schrödinger & Wells"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "sheet-3"}
                onClick={() => handleItemClick("sheet-3")}
                icon={<FileText className="w-4 h-4 text-indigo-400" />}
                label="Sheet 3: Atomic Physics"
                shortLabel="S3"
                subtitle="Bohr & X-Rays"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "sheet-4"}
                onClick={() => handleItemClick("sheet-4")}
                icon={<FileText className="w-4 h-4 text-amber-400" />}
                label="Sheet 4: Special Relativity"
                shortLabel="S4"
                subtitle="Lorentz & E=mc²"
                collapsed={collapsed && !isMobileOpen}
              />
            </div>
          </div>

          {/* Category 2: Exams & Study */}
          <div>
            {(!collapsed || isMobileOpen) && (
              <div className="px-3 mb-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono">
                <span>Exams &amp; Study</span>
              </div>
            )}
            <div className="space-y-1">
              <SidebarItem
                active={currentTab === "chapter-exam"}
                onClick={() => handleItemClick("chapter-exam")}
                icon={<ShieldCheck className="w-4 h-4 text-cyan-400" />}
                label="Exams & Mocks"
                shortLabel="Exams"
                subtitle="Ch. 1–4 + 10 Mocks"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "global-equations"}
                onClick={() => handleItemClick("global-equations")}
                icon={<FileSpreadsheet className="w-4 h-4 text-emerald-400" />}
                label="Equations & Constants"
                shortLabel="Eqs"
                subtitle="Master Cheatsheet"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "flashcards"}
                onClick={() => handleItemClick("flashcards")}
                icon={<Layers className="w-4 h-4 text-indigo-400" />}
                label="Study Recall"
                shortLabel="Recall"
                subtitle="Cards & Mnemonics"
                collapsed={collapsed && !isMobileOpen}
              />
            </div>
          </div>

          {/* Category 3: Lab & Resources */}
          <div>
            {(!collapsed || isMobileOpen) && (
              <div className="px-3 mb-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono">
                <span>Lab &amp; Resources</span>
              </div>
            )}
            <div className="space-y-1">
              <SidebarItem
                active={currentTab === "visualizer"}
                onClick={() => handleItemClick("visualizer")}
                icon={<Activity className="w-4 h-4 text-cyan-400" />}
                label="Interactive Physics Lab"
                shortLabel="Lab"
                subtitle="Sims & Sandboxes"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "videos"}
                onClick={() => handleItemClick("videos")}
                icon={<Tv className="w-4 h-4 text-red-400" />}
                label="Lecture Theater"
                shortLabel="Videos"
                subtitle="10 Lectures"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "official-docs"}
                onClick={() => handleItemClick("official-docs")}
                icon={<GraduationCap className="w-4 h-4 text-teal-400" />}
                label="Past Official Papers"
                shortLabel="Papers"
                subtitle="2020–2021"
                collapsed={collapsed && !isMobileOpen}
              />
              <SidebarItem
                active={currentTab === "terminal"}
                onClick={() => {
                  if (onOpenTerminalDrawer) {
                    onOpenTerminalDrawer();
                  } else {
                    handleItemClick("terminal");
                  }
                  if (onCloseMobile) onCloseMobile();
                }}
                icon={<Terminal className="w-4 h-4 text-emerald-400" />}
                label="AI Physics Tutor"
                shortLabel="Tutor"
                subtitle="Step Helper"
                collapsed={collapsed && !isMobileOpen}
              />
            </div>
          </div>
        </div>

        {/* Footer: Credits, Discord, & Discrete Prompt Studio Link */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 space-y-2">
          {(!collapsed || isMobileOpen) && (
            <PWAInstallButton variant="sidebar" className="mb-2" />
          )}

          {(!collapsed || isMobileOpen) && (
            <a
              href="https://discord.gg/p6hkRbzFTn"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs transition-colors min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span className="font-medium">Join Study Discord</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          )}

          {(!collapsed || isMobileOpen) ? (
            <div className="px-2 pt-1 flex items-center justify-between text-xs text-slate-400 font-mono">
              <div>
                <span className="text-slate-300 block font-sans font-medium text-xs">RefLib by Mahran</span>
                <span className="text-slate-500 text-xs">ELCn114 Modern Academy</span>
              </div>
              <button
                type="button"
                onClick={() => handleItemClick("prompts")}
                className={`inline-flex items-center justify-center gap-1 px-2.5 min-h-[44px] min-w-[44px] rounded-md text-xs transition-colors active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  currentTab === "prompts"
                    ? "bg-cyan-500/20 text-cyan-300"
                    : "text-slate-500 hover:text-slate-300 hover:bg-slate-900"
                }`}
                title="Developer Prompt Studio"
                aria-label="Open Developer Prompt Studio"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>v2.5</span>
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => handleItemClick("prompts")}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-xs font-mono text-slate-400 hover:text-cyan-300 hover:bg-slate-900 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                title="Developer Prompt Studio (v2.5)"
                aria-label="Open Developer Prompt Studio"
              >
                v2.5
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

interface SidebarItemProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  shortLabel: string;
  subtitle?: string;
  collapsed: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  active,
  onClick,
  icon,
  label,
  shortLabel,
  subtitle,
  collapsed,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
        active
          ? "bg-slate-900 text-white border border-slate-700/80 shadow-sm"
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 active:bg-slate-800"
      } ${collapsed ? "justify-center px-0" : ""}`}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && (
        <div className="flex-1 flex items-baseline justify-between overflow-hidden">
          <span className="truncate text-left font-medium text-xs sm:text-[13px]">{label}</span>
          {subtitle && (
            <span className="text-xs text-slate-500 font-mono shrink-0 ml-2 hidden xl:inline">
              {subtitle}
            </span>
          )}
        </div>
      )}
      {collapsed && <span className="sr-only">{shortLabel}</span>}
    </button>
  );
};

