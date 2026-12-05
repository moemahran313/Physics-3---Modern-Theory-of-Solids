import React, { useState, useRef } from "react";
import { MANDATORY_CONSTANTS } from "../lib/constants";
import { MathView } from "./LaTeXRenderer";
import { useModalFocusTrap } from "../hooks/useModalFocusTrap";
import { X, Copy, Check, Search, ShieldCheck } from "lucide-react";

interface ConstantsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConstantsModal: React.FC<ConstantsModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useModalFocusTrap({
    isOpen,
    containerRef: modalRef,
    onClose,
  });

  if (!isOpen) return null;

  const filtered = MANDATORY_CONSTANTS.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.notes.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopy = (symbol: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedSymbol(symbol);
    setTimeout(() => setCopiedSymbol(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="constants-modal-title"
        tabIndex={-1}
        className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden focus:outline-none"
      >
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-indigo-500/20 text-indigo-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h2 id="constants-modal-title" className="text-base sm:text-lg font-bold text-white leading-tight">
                Mandatory Physical Constants
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Standardized modern physics values enforced in Modern Academy ELCn114.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            aria-label="Close physical constants dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 sm:p-4 border-b border-slate-800/80 bg-slate-950/60">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search constants (e.g. Planck, Compton, Rydberg)..."
              aria-label="Search physical constants"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-11 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear constants search"
                className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-xl active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((c) => (
                <div
                  key={c.symbol}
                  className="min-w-0 p-3.5 sm:p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between space-y-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between mb-1.5 gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 truncate">
                        {c.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(c.symbol, c.valueSI)}
                        className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono transition-colors min-h-[44px] shrink-0 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        title="Copy SI value"
                        aria-label={`Copy ${c.name} SI value`}
                      >
                        {copiedSymbol === c.symbol ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 py-0.5 min-w-0">
                      <div className="px-2 py-0.5 rounded bg-indigo-950/60 border border-indigo-800/40 text-sm overflow-x-auto max-w-full">
                        <MathView math={c.latex} />
                      </div>
                      <div className="text-sm font-mono tabular-nums text-indigo-300 overflow-x-auto max-w-full">
                        <MathView math={`= ${c.valueSI}`} />
                      </div>
                    </div>

                    {c.valueAtomic && (
                      <div className="text-xs font-mono tabular-nums text-slate-400 mt-1.5 overflow-x-auto max-w-full">
                        Atomic / eV: <MathView math={`= ${c.valueAtomic}`} />
                      </div>
                    )}

                    <div className="text-xs font-mono text-cyan-300/85 mt-1 overflow-x-auto max-w-full">
                      Units: <MathView math={c.units} />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/70 text-xs text-slate-400 leading-relaxed">
                    {c.notes}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No physical constants match &ldquo;<strong className="text-white">{searchTerm}</strong>&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span className="hidden sm:inline">Standardized Course Repository: All values verified</span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors text-center min-h-[44px] active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Close Repository
          </button>
        </div>
      </div>
    </div>
  );
};
