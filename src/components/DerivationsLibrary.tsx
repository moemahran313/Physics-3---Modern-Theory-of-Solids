import React, { useState } from "react";
import { DUAL_TRACK_TOPICS } from "../lib/curriculumData";
import { MathView, FormattedContent } from "./LaTeXRenderer";
import { Binary, Search, Terminal, ChevronDown, ChevronUp, Printer } from "lucide-react";

export const DerivationsLibrary: React.FC<{
  onOpenTerminalWithTopic?: (topicTitle: string) => void;
}> = ({ onOpenTerminalWithTopic }) => {
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string>(DUAL_TRACK_TOPICS[0].id);

  const filtered = DUAL_TRACK_TOPICS.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.mathTrack.title.toLowerCase().includes(search.toLowerCase()) ||
    t.mathTrack.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400 shrink-0">
                <Binary className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                First-Principles Mathematical Derivations Repository
              </h1>
            </div>
            <p className="text-sm text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
              Strictly rigorous, unshortened proofs from initial conservation axioms to final
              measurable limits without skipped algebraic steps.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              title="Print Derivations Repository / Save as PDF"
              className="px-3.5 py-2 rounded-xl bg-purple-600/25 hover:bg-purple-600/35 border border-purple-500/40 text-xs font-medium text-purple-200 transition-colors flex items-center gap-1.5 shrink-0 min-h-[40px]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Proofs</span>
            </button>
            <div className="relative min-w-[200px] sm:min-w-[260px] flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search proofs (e.g. Compton, Well, Bohr)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 min-h-[40px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Proofs Accordion List */}
      <div className="-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl divide-y divide-slate-800/70 overflow-hidden">
        {filtered.map((topic) => {
          const isExpanded = expandedId === topic.id;
          const primaryEquation = topic.mathTrack.equations[0]?.latex || "";

          return (
            <div key={topic.id} className="min-w-0">
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? "" : topic.id)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-purple-950/80 text-purple-300 border border-purple-800/40 shrink-0 tabular-nums">
                    {topic.chapterId.toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-white flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{topic.title}</span>
                      <span className="text-xs font-normal text-slate-400">
                        ({topic.mathTrack.title})
                      </span>
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {primaryEquation && (
                    <div className="hidden md:block text-xs font-mono text-purple-300 px-3 py-1 rounded-lg bg-slate-950/80 border border-slate-800">
                      <MathView math={primaryEquation} />
                    </div>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Accordion Body */}
              <div
                className={`${
                  isExpanded ? "block" : "hidden print:block"
                } px-4 pb-5 pt-2 sm:px-6 sm:pb-6 border-t border-slate-800/70 space-y-5`}
              >
                {/* Governing Equations */}
                <div className="space-y-2.5 pt-2">
                  <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">
                    Governing Laws &amp; Boundary Equations
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {topic.mathTrack.equations.map((eq, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-center space-y-1.5 min-w-0"
                      >
                        <span className="text-xs font-mono text-purple-300 block font-medium">
                          {eq.label}
                        </span>
                        <div className="overflow-x-auto py-1">
                          <MathView math={eq.latex} displayMode={true} />
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{eq.annotation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step-by-Step Derivation */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
                    Complete Step-by-Step Proof
                  </h3>
                  <div className="divide-y divide-slate-800/60">
                    {topic.mathTrack.derivationSteps.map((step, idx) => (
                      <div key={idx} className="py-4 first:pt-2 last:pb-1 space-y-2.5 min-w-0">
                        <div className="font-semibold text-sm text-purple-300 flex items-center justify-between gap-2">
                          <span>
                            {step.stepNumber}. {step.title}
                          </span>
                          <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                            Step {idx + 1}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 overflow-x-auto text-center">
                          <MathView math={step.math} displayMode={true} />
                        </div>
                        <div className="text-slate-300 text-sm leading-relaxed">
                          <strong className="text-purple-200 font-semibold">
                            Physical &amp; Algebraic Rationale:{" "}
                          </strong>
                          <FormattedContent content={step.explanation} className="inline" />
                        </div>
                        {step.boundaryOrLimit && (
                          <div className="text-xs font-mono text-cyan-300 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-800/80 leading-relaxed">
                            <strong className="text-cyan-400">
                              Physical Boundary / Limit Check:{" "}
                            </strong>
                            <FormattedContent content={step.boundaryOrLimit} className="inline" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex justify-end pt-2 border-t border-slate-800/60">
                  <button
                    type="button"
                    onClick={() => onOpenTerminalWithTopic?.(`/derive ${topic.title}`)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-colors min-h-[40px]"
                  >
                    <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Request Socratic Interrogation in AI Tutor</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
