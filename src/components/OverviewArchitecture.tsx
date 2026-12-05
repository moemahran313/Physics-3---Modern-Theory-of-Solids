import React from "react";
import { NavMode } from "../types";
import { MathView } from "./LaTeXRenderer";
import {
  Terminal,
  BookOpen,
  Sliders,
  ShieldCheck,
  FileText,
} from "lucide-react";

interface OverviewProps {
  onNavigate: (tab: NavMode) => void;
  onOpenConstants: () => void;
  onExecuteTrigger: (cmd: string) => void;
}

export const OverviewArchitecture: React.FC<OverviewProps> = ({
  onNavigate,
  onOpenConstants,
  onExecuteTrigger,
}) => {
  return (
    <div className="space-y-6 pb-8">
      {/* Header Panel */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-emerald-400 font-semibold">ELCN114 / ELC 214</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-indigo-300">Modern Academy Standard</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Physics 3 Workstation</span>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-tight">
            Autonomous Educational Core Engine &amp; Interactive Workstation
          </h1>

          <p className="text-[15px] sm:text-base text-slate-300 leading-[1.65]">
            Engineered exclusively for engineering students mastering the{" "}
            <strong className="text-white">Modern Theory of Solids</strong>. Operates with
            mathematical precision, physical intuition, and zero tolerance for hand-waving or
            superficial summaries.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("official-docs")}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs sm:text-sm flex items-center gap-2 transition-colors min-h-[44px]"
            >
              <FileText className="w-4 h-4 text-emerald-100 shrink-0" />
              <span>Official Final Exams (2020/2021)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("terminal")}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs sm:text-sm flex items-center gap-2 transition-colors min-h-[44px]"
            >
              <Terminal className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Launch AI Physics Tutor</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("visualizer")}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs sm:text-sm flex items-center gap-2 border border-slate-700 transition-colors min-h-[44px]"
            >
              <Sliders className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Interactive Physics Lab</span>
            </button>
            <button
              type="button"
              onClick={onOpenConstants}
              className="px-4 py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-indigo-300 font-medium text-xs sm:text-sm flex items-center gap-2 border border-slate-800 transition-colors min-h-[44px]"
            >
              <span>Physical Constants (h, c, e, λc)</span>
            </button>
          </div>
        </div>
      </div>

      {/* The 3 Core Pedagogical Axioms */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 px-1 sm:px-0">
          <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0" />
          <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            The Three Enforced Pedagogical Axioms
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          <div className="-mx-3 sm:mx-0 p-4 sm:p-5 sm:rounded-2xl bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 space-y-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold font-mono text-sm">
              I
            </div>
            <h3 className="text-base font-bold text-white">
              Double-Immersive Dual Encoding
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every single concept simultaneously renders across two tightly synchronized tracks:
              the <strong className="text-slate-100">Abstract Mathematical &amp; Symbolic Track</strong>{" "}
              (formal proofs, LaTeX operators, boundary substitutions) and the{" "}
              <strong className="text-slate-100">Concrete Mental Model Track</strong> (physical
              intuition, analogies, mechanical imagery).
            </p>
          </div>

          <div className="-mx-3 sm:mx-0 p-4 sm:p-5 sm:rounded-2xl bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 space-y-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold font-mono text-sm">
              II
            </div>
            <h3 className="text-base font-bold text-white">
              Axiomatic Structural Scaffolding
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Never present equations as magic. Every formula follows an unbreakable 5-step lineage:{" "}
              <strong className="text-slate-100">Starting Conservation Axiom</strong> &rarr;{" "}
              <strong className="text-slate-100">Classical Breakdown Point</strong> &rarr;{" "}
              <strong className="text-slate-100">Quantum/Relativistic Postulate</strong> &rarr;{" "}
              <strong className="text-slate-100">Mathematical Bridge</strong> &rarr;{" "}
              <strong className="text-slate-100">Physical Measurement</strong>.
            </p>
          </div>

          <div className="-mx-3 sm:mx-0 p-4 sm:p-5 sm:rounded-2xl bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 space-y-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold font-mono text-sm">
              III
            </div>
            <h3 className="text-base font-bold text-white">
              Socratic Mental Sandboxing
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Do not simply assert conclusions. Force critical thinking by driving boundary
              conditions to their extremes:{" "}
              <MathView math="\lim \theta \to 0, \pi" className="text-cyan-300" />,{" "}
              <MathView math="\lim v \to c" className="text-cyan-300" />,{" "}
              <MathView math="\lim \lambda \to 0" className="text-cyan-300" />. Expose exactly where
              classical mechanics explodes into catastrophe.
            </p>
          </div>
        </div>
      </div>

      {/* Curriculum Coverage (The 4 Modern Academy Chapters) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1 sm:px-0">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-5 h-5 text-sky-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight truncate">
              Curricular Modules &amp; Lecture Sequences
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("sheet-1")}
            className="text-xs text-sky-400 hover:text-sky-300 font-mono transition-colors shrink-0"
          >
            Browse Sheets &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <ChapterCard
            chapterNum="1"
            title="Quantum Physics & Radiation Catastrophe"
            topics={[
              "Blackbody & Planck Oscillators",
              "Photoelectric & Stopping Potential",
              "Compton Relativistic Scattering",
            ]}
            onClick={() => onNavigate("sheet-1")}
            accent="sm:border-rose-900/50 hover:border-rose-500/60"
          />
          <ChapterCard
            chapterNum="2"
            title="Wave Mechanics & Bound States"
            topics={[
              "De Broglie Matter Waves",
              "Heisenberg Uncertainty Principle",
              "1D Infinite Square Well",
              "Barrier Tunneling & STM",
            ]}
            onClick={() => onNavigate("sheet-2")}
            accent="sm:border-emerald-900/50 hover:border-emerald-500/60"
          />
          <ChapterCard
            chapterNum="3"
            title="Atomic Physics & Structural Transitions"
            topics={[
              "Bohr Hydrogen Atom & Quantization",
              "Rydberg Spectral Lines",
              "Four Quantum Numbers",
              "X-Ray Emission & Moseley's Law",
            ]}
            onClick={() => onNavigate("sheet-3")}
            accent="sm:border-amber-900/50 hover:border-amber-500/60"
          />
          <ChapterCard
            chapterNum="4"
            title="Special Theory of Relativity"
            topics={[
              "Einstein's Two Postulates",
              "Lorentz Coordinate Transforms",
              "Time Dilation & Length Contraction",
              "Relativistic Momentum & E=mc²",
            ]}
            onClick={() => onNavigate("sheet-4")}
            accent="sm:border-indigo-900/50 hover:border-indigo-500/60"
          />
        </div>
      </div>

      {/* Command Triggers Reference Matrix */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
              Operational Command Triggers Matrix
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Tap any trigger to launch in AI Tutor
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs font-mono">
          <TriggerRow
            cmd="/lecture [topic]"
            desc="Axiomatic structural lecture with Dual-Track Encoding"
            example="/lecture Compton Scattering"
            onTrigger={() => onExecuteTrigger("/lecture Compton Scattering")}
          />
          <TriggerRow
            cmd="/derive [law]"
            desc="Unabridged first-principles proof without skipped steps"
            example="/derive Compton Shift Formula"
            onTrigger={() => onExecuteTrigger("/derive Compton Shift Formula")}
          />
          <TriggerRow
            cmd="/sandbox [phenomenon]"
            desc="Boundary condition stress testing & real-time simulations"
            example="/sandbox Photoelectric Effect"
            onTrigger={() => onExecuteTrigger("/sandbox Photoelectric Effect")}
          />
          <TriggerRow
            cmd="/exam-trainer [chapter]"
            desc="Authentic Modern Academy Exam questions (Types A, B, C, D)"
            example="/exam-trainer Chapter 2"
            onTrigger={() => onExecuteTrigger("/exam-trainer Chapter 2 Bound States")}
          />
          <TriggerRow
            cmd="/mnemonics [topic]"
            desc="High-yield structural memory anchors for spectra and series"
            example="/mnemonics Hydrogen Series"
            onTrigger={() => onExecuteTrigger("/mnemonics Hydrogen Series")}
          />
          <TriggerRow
            cmd="/lab-analyzer [experiment]"
            desc="Historical experiment setup, detector, and classical breakdown"
            example="/lab-analyzer Davisson-Germer"
            onTrigger={() => onExecuteTrigger("/lab-analyzer Davisson-Germer Experiment")}
          />
        </div>
      </div>
    </div>
  );
};

const ChapterCard: React.FC<{
  chapterNum: string;
  title: string;
  topics: string[];
  onClick: () => void;
  accent: string;
}> = ({ chapterNum, title, topics, onClick, accent }) => (
  <button
    type="button"
    onClick={onClick}
    className={`-mx-3 sm:mx-0 p-4 sm:p-5 sm:rounded-2xl bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 ${accent} text-left cursor-pointer transition-colors flex flex-col justify-between space-y-4 min-w-0`}
  >
    <div className="space-y-2 w-full min-w-0">
      <span className="text-xs font-mono text-indigo-400 font-bold tabular-nums">
        CHAPTER {chapterNum}
      </span>
      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">{title}</h3>
      <ul className="space-y-1 pt-1">
        {topics.map((t, i) => (
          <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5 min-w-0">
            <span aria-hidden="true" className="text-slate-600 shrink-0">&ndash;</span>
            <span className="truncate">{t}</span>
          </li>
        ))}
      </ul>
    </div>
    <div className="text-xs font-mono text-indigo-300 flex items-center gap-1 pt-2 border-t border-slate-800/70 w-full">
      <span>Open Sheet</span>
      <span>&rarr;</span>
    </div>
  </button>
);

const TriggerRow: React.FC<{
  cmd: string;
  desc: string;
  example: string;
  onTrigger: () => void;
}> = ({ cmd, desc, example, onTrigger }) => (
  <button
    type="button"
    onClick={onTrigger}
    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-emerald-500/50 hover:bg-slate-900/80 cursor-pointer transition-colors flex items-center justify-between gap-3 text-left min-w-0 w-full"
  >
    <div className="min-w-0 flex-1">
      <div className="text-emerald-400 font-bold truncate">{cmd}</div>
      <div className="text-slate-300 text-xs font-sans mt-0.5 leading-snug">{desc}</div>
      <div className="text-slate-500 text-xs mt-1 truncate">e.g. {example}</div>
    </div>
    <span className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-200 border border-slate-700/80 whitespace-nowrap shrink-0">
      Run &rarr;
    </span>
  </button>
);
