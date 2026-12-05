import React, { useState } from "react";
import { MNEMONIC_CARDS } from "../lib/curriculumData";
import { MnemonicCard } from "../types";
import { BrainCircuit, Lightbulb, Sparkles } from "lucide-react";

export const MnemonicsDeck: React.FC = () => {
  const [selectedMnemonicId, setSelectedMnemonicId] = useState<string>(MNEMONIC_CARDS[0].id);

  const activeMnemonic: MnemonicCard =
    MNEMONIC_CARDS.find((m) => m.id === selectedMnemonicId) || MNEMONIC_CARDS[0];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Title & Selector */}
      <div className="sm:bg-slate-900/70 sm:border sm:border-slate-800/80 sm:rounded-2xl sm:p-6 pb-4 border-b border-slate-800/80 sm:border-b">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </span>
          <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
            Structural Mnemonics &amp; Memory Anchors
          </h2>
        </div>
        <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
          Instantly recall spectral series, quantum number hierarchies, relativity sign conventions, and scattering limits under exam conditions.
        </p>

        {/* Mnemonics Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-800/70">
          {MNEMONIC_CARDS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMnemonicId(m.id)}
              className={`p-3 rounded-xl border text-left transition-colors min-w-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                selectedMnemonicId === m.id
                  ? "bg-slate-800 border-amber-500/60 text-white"
                  : "bg-slate-950/80 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
              }`}
            >
              <div className="text-xs font-mono text-amber-400 mb-0.5">
                {m.chapterId.toUpperCase()}
              </div>
              <div className="text-xs font-bold truncate">{m.concept}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Mnemonic Detail Card */}
      <div className="sm:bg-slate-900/70 sm:border sm:border-slate-800/80 sm:rounded-2xl sm:p-6 space-y-5">
        <div className="border-b border-slate-800/70 pb-4">
          <span className="text-xs font-mono text-amber-400 font-semibold">
            Chapter {activeMnemonic.chapterId.toUpperCase()}
          </span>
          <h3 className="text-xl font-bold text-white mt-1">{activeMnemonic.concept}</h3>
          <p className="text-sm text-slate-300 mt-1 leading-relaxed">{activeMnemonic.explanation}</p>
        </div>

        {/* Catchphrase Inset */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5 text-amber-400" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-400 block">
              Memory Catchphrase
            </span>
            <div className="text-base sm:text-lg font-bold text-white tracking-wide mt-0.5">
              &ldquo;{activeMnemonic.mnemonicPhrase}&rdquo;
            </div>
          </div>
        </div>

        {/* Visual Anchor */}
        <div className="py-3 border-y border-slate-800/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-amber-300">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Concrete Mental Image</span>
          </div>
          <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed pl-6">
            {activeMnemonic.visualAnchor}
          </p>
        </div>

        {/* Rules & Sequence Breakdown */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            Deconstructed Structural Rules
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeMnemonic.rules.map((rule, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/60 space-y-1 min-w-0"
              >
                <div className="font-mono text-amber-400 text-xs font-bold tabular-nums">
                  Rule {i + 1}
                </div>
                <div className="text-sm text-slate-200 leading-relaxed">{rule}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
