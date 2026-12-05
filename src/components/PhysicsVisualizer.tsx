import React, { useState, useEffect, useRef } from "react";
import { InteractiveSandboxes } from "./InteractiveSandboxes";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Sliders, 
  Activity
} from "lucide-react";

export type VisualizationConcept =
  | "wavepacket"
  | "potential_well"
  | "tunneling"
  | "blackbody"
  | "compton"
  | "photoelectric"
  | "bohr_atom"
  | "relativity";

export interface PhysicsVisualizerProps {
  initialConcept?: VisualizationConcept;
  initialLabMode?: "visualizer" | "sandboxes";
  embedded?: boolean;
  onNavigateToTab?: (tab: string) => void;
  onOpenTerminalWithCommand?: (cmd: string) => void;
  className?: string;
}

export const PhysicsVisualizer: React.FC<PhysicsVisualizerProps> = ({
  initialConcept = "wavepacket",
  initialLabMode = "visualizer",
  embedded = false,
  onOpenTerminalWithCommand,
  className = "",
}) => {
  const [selectedConcept, setSelectedConcept] = useState<VisualizationConcept>(initialConcept);
  const [labMode, setLabMode] = useState<"visualizer" | "sandboxes">(initialLabMode);

  useEffect(() => {
    if (initialConcept) {
      setSelectedConcept(initialConcept);
    }
  }, [initialConcept]);

  useEffect(() => {
    if (initialLabMode) {
      setLabMode(initialLabMode);
    }
  }, [initialLabMode]);

  if (!embedded && labMode === "sandboxes") {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setLabMode("visualizer")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 transition-all min-h-[38px]"
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Dynamic Visualizer</span>
          </button>
          <button
            type="button"
            onClick={() => setLabMode("sandboxes")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white shadow-sm transition-all min-h-[38px]"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-300" />
            <span>Boundary Sandboxes (7)</span>
          </button>
        </div>
        <InteractiveSandboxes onOpenTerminalWithCommand={onOpenTerminalWithCommand} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!embedded && (
        <div className="flex items-center p-1 rounded-xl bg-slate-900/80 border border-slate-800/80 w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setLabMode("visualizer")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-600 text-white transition-colors min-h-[38px]"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Dynamic Visualizer</span>
          </button>
          <button
            type="button"
            onClick={() => setLabMode("sandboxes")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors min-h-[38px]"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Boundary Sandboxes (7)</span>
          </button>
        </div>
      )}

      <div
        className={`flex flex-col ${
          embedded
            ? "bg-slate-900/70 border border-slate-800/80 rounded-2xl"
            : "-mx-3 sm:mx-0 bg-slate-900/40 sm:bg-slate-900/70 border-y sm:border border-slate-800/80 sm:rounded-2xl"
        } overflow-hidden ${className}`}
      >
        {/* Header bar */}
        <div className="px-4 py-3.5 bg-slate-950/80 border-b border-slate-800/80 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
              <Activity className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white flex flex-wrap items-center gap-2">
                <span>Dynamic Physics Visualizer</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/40">
                  /visualize {selectedConcept}
                </span>
              </h3>
              {!embedded && (
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time phase/group velocities, wave packet dispersion, probability densities, and relativistic invariants.
                </p>
              )}
            </div>
          </div>

          {/* Concept Selector List */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 max-w-full">
            <button
              type="button"
              onClick={() => setSelectedConcept("wavepacket")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "wavepacket"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Wavepacket
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("potential_well")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "potential_well"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Potential Well
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("tunneling")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "tunneling"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Tunneling
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("blackbody")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "blackbody"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Blackbody
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("compton")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "compton"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Compton
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("photoelectric")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "photoelectric"
                  ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Photoelectric
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("bohr_atom")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "bohr_atom"
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Bohr Atom
            </button>
            <button
              type="button"
              onClick={() => setSelectedConcept("relativity")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                selectedConcept === "relativity"
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/50"
                  : "text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800/80"
              }`}
            >
              Relativity
            </button>
          </div>
        </div>

        {/* Main Active Simulation Container */}
        <div className="p-3.5 sm:p-5 min-w-0">
          {selectedConcept === "wavepacket" && <WavepacketVisualizer />}
          {selectedConcept === "potential_well" && <PotentialWellVisualizer />}
          {selectedConcept === "tunneling" && <TunnelingVisualizer />}
          {selectedConcept === "blackbody" && <BlackbodyVisualizer />}
          {selectedConcept === "compton" && <ComptonVisualizer />}
          {selectedConcept === "photoelectric" && <PhotoelectricVisualizer />}
          {selectedConcept === "bohr_atom" && <BohrAtomVisualizer />}
          {selectedConcept === "relativity" && <RelativityVisualizer />}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   1. WAVEPACKET VISUALIZER: SPATIAL & TEMPORAL EVOLUTION, VP VS VG
   ========================================================================= */
const WavepacketVisualizer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [dispersionMode, setDispersionMode] = useState<"matter" | "em" | "anomalous">("matter");
  const [packetWidth, setPacketWidth] = useState<number>(35);
  const [centralK, setCentralK] = useState<number>(0.12);
  const [showComponents, setShowComponents] = useState<boolean>(true);
  const [showEnvelope, setShowEnvelope] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1.0);
  const timeRef = useRef<number>(0);
  const animFrameRef = useRef<number>(0);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 600, height: 280 });

  const vpMultiplier = dispersionMode === "matter" ? 0.5 : dispersionMode === "em" ? 1.0 : 2.0;
  const vgMultiplier = 1.0;
  const vgVal = (centralK * 30 * vgMultiplier).toFixed(2);
  const vpVal = (centralK * 30 * vpMultiplier).toFixed(2);
  const deltaXVal = (packetWidth * 0.1).toFixed(2);
  const deltaPVal = (1.054 / (2 * parseFloat(deltaXVal))).toFixed(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const applySize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(container.clientWidth || 600));
      const h = w < 480 ? 240 : 290;
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    applySize();
    const observer = new ResizeObserver(applySize);
    observer.observe(container);

    const numComponents = 7;
    const dk = 0.02;

    const render = () => {
      const { width, height } = sizeRef.current;
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, width, height);

      const t = timeRef.current;
      const centerY = height / 2;
      const centerX = width / 2;

      const effectiveVg = centralK * 30 * vgMultiplier * 1.5;
      const xCenter = ((centerX + effectiveVg * t) % (width + 200)) - 100;

      // Grid / Axes
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.moveTo(centerX, 0);
      ctx.lineTo(centerX, height);
      ctx.stroke();

      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, centerY - 4);
        ctx.lineTo(x, centerY + 4);
        ctx.strokeStyle = "#334155";
        ctx.stroke();
      }

      if (showComponents) {
        const componentColors = [
          "rgba(56, 189, 248, 0.25)",
          "rgba(168, 85, 247, 0.25)",
          "rgba(236, 72, 153, 0.25)",
          "rgba(34, 197, 94, 0.25)",
          "rgba(245, 158, 11, 0.25)",
          "rgba(99, 102, 241, 0.25)",
          "rgba(20, 184, 166, 0.25)",
        ];

        for (let i = 0; i < numComponents; i++) {
          const ki = centralK + (i - (numComponents - 1) / 2) * dk;
          const omegai =
            dispersionMode === "matter"
              ? ki * ki * 15
              : dispersionMode === "em"
              ? ki * 30
              : Math.sqrt(Math.abs(ki)) * 25;

          ctx.beginPath();
          ctx.strokeStyle = componentColors[i % componentColors.length];
          ctx.lineWidth = 1;

          for (let x = 0; x < width; x += 2) {
            const phase = ki * (x - centerX) - omegai * t;
            const weight = Math.exp(-Math.pow((ki - centralK) / (2 * dk), 2));
            const y = centerY + Math.cos(phase) * 26 * weight;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      const sigma = packetWidth;
      const amp = Math.min(68, height * 0.24);
      if (showEnvelope) {
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
        ctx.lineWidth = 1.5;

        for (let x = 0; x < width; x += 2) {
          const dx = x - xCenter;
          const env = Math.exp(-(dx * dx) / (2 * sigma * sigma)) * amp;
          const y = centerY - env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.beginPath();
        for (let x = 0; x < width; x += 2) {
          const dx = x - xCenter;
          const env = Math.exp(-(dx * dx) / (2 * sigma * sigma)) * amp;
          const y = centerY + env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      const effectiveVp = centralK * 30 * vpMultiplier * 1.5;

      for (let x = 0; x < width; x += 1.5) {
        const dx = x - xCenter;
        const envelope = Math.exp(-(dx * dx) / (2 * sigma * sigma)) * amp;
        const carrierPhase = centralK * (x - centerX) - centralK * effectiveVp * t;
        const y = centerY - envelope * Math.cos(carrierPhase);

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 11px JetBrains Mono, monospace";
      const labelX = Math.min(Math.max(xCenter - 40, 12), Math.max(12, width - 165));
      ctx.fillText(`v_g = ${vgVal} c`, labelX, Math.max(22, centerY - amp - 14));

      ctx.beginPath();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      const arrowX = Math.min(Math.max(xCenter, 36), Math.max(36, width - 48));
      const arrowY = Math.max(30, centerY - amp - 6);
      ctx.moveTo(arrowX, arrowY);
      ctx.lineTo(arrowX + 30, arrowY);
      ctx.lineTo(arrowX + 24, arrowY - 4);
      ctx.moveTo(arrowX + 30, arrowY);
      ctx.lineTo(arrowX + 24, arrowY + 4);
      ctx.stroke();

      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`v_p = ${vpVal} c`, 12, 22);

      if (isPlaying) {
        timeRef.current += 0.03 * simSpeed;
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      observer.disconnect();
    };
  }, [isPlaying, dispersionMode, packetWidth, centralK, showComponents, showEnvelope, simSpeed, vgVal, vpVal]);

  const handleReset = () => {
    timeRef.current = 0;
  };

  return (
    <div className="space-y-4">
      {/* Canvas Container + Non-Overlapping Stat Strip */}
      <div className="rounded-xl overflow-hidden border border-slate-800/80 bg-slate-950">
        <div ref={containerRef} className="w-full">
          <canvas ref={canvasRef} className="block" />
        </div>

        <div className="border-t border-slate-800/80 bg-slate-950/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-amber-400">v_g:</strong>{" "}
              <span className="text-slate-200">{vgVal} c</span>
            </span>
            <span>
              <strong className="text-sky-400">v_p:</strong>{" "}
              <span className="text-slate-200">{vpVal} c</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-cyan-400">&Delta;x:</strong>{" "}
              <span className="text-slate-200">{deltaXVal} nm</span>
            </span>
            <span>
              <strong className="text-purple-400">&Delta;p:</strong>{" "}
              <span className="text-slate-200">{deltaPVal}&times;10⁻²⁵</span>
            </span>
          </div>
        </div>
      </div>

      {/* Control Panel Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        {/* Playback Controls & Dispersion Mode */}
        <div className="min-w-0 space-y-3">
          <span className="font-mono text-slate-400 uppercase text-xs font-bold block">
            Playback &amp; Dispersion
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-600/25 hover:bg-cyan-600/35 text-cyan-200 border border-cyan-500/40 font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset simulation time"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              title="Reset Time t = 0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <select
              aria-label="Simulation speed"
              value={simSpeed}
              onChange={(e) => setSimSpeed(Number(e.target.value))}
              className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs tabular-nums"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1.0x</option>
              <option value={2}>2.0x</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 font-medium block">Physical Medium</label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setDispersionMode("matter")}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  dispersionMode === "matter"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                Matter
              </button>
              <button
                type="button"
                onClick={() => setDispersionMode("em")}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  dispersionMode === "em"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/50"
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setDispersionMode("anomalous")}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  dispersionMode === "anomalous"
                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/50"
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                Anom.
              </button>
            </div>
          </div>
        </div>

        {/* Sliders for Packet Width & Central Wavenumber */}
        <div className="min-w-0 space-y-3 pt-3 border-t border-slate-800/70 md:pt-0 md:border-t-0">
          <span className="font-mono text-slate-400 uppercase text-xs font-bold block">
            Wavepacket Parameters
          </span>
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5">
              <span>Packet Width (&Delta;x)</span>
              <span className="font-mono text-cyan-300 tabular-nums">{packetWidth} px</span>
            </div>
            <input
              type="range"
              min="15"
              max="70"
              value={packetWidth}
              onChange={(e) => setPacketWidth(Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg h-1.5"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5">
              <span>Central Wavenumber k₀</span>
              <span className="font-mono text-cyan-300 tabular-nums">{centralK.toFixed(2)} rad/px</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.25"
              step="0.01"
              value={centralK}
              onChange={(e) => setCentralK(Number(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-800 rounded-lg h-1.5"
            />
          </div>
        </div>

        {/* Visual Toggles & Mathematical Summary */}
        <div className="min-w-0 space-y-3 pt-3 border-t border-slate-800/70 md:pt-0 md:border-t-0">
          <span className="font-mono text-slate-400 uppercase text-xs font-bold block">
            Display Layers &amp; Relations
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showComponents}
                onChange={(e) => setShowComponents(e.target.checked)}
                className="accent-cyan-500 rounded"
              />
              <span>Fourier Harmonics</span>
            </label>
            <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showEnvelope}
                onChange={(e) => setShowEnvelope(e.target.checked)}
                className="accent-amber-500 rounded"
              />
              <span>Envelope</span>
            </label>
          </div>

          <div className="pt-2.5 border-t border-slate-800/70 text-xs text-slate-300 space-y-1 font-mono">
            <div>&bull; Phase: <span className="text-cyan-300">v_p = &omega;/k = E/p</span></div>
            <div>&bull; Group: <span className="text-cyan-300">v_g = d&omega;/dk = dE/dp</span></div>
            <div>&bull; Matter: <span className="text-amber-300">v_g = 2v_p (&omega; &prop; k&sup2;)</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. POTENTIAL WELL VISUALIZER: PROBABILITY DENSITIES, NODES, ENERGY STATES
   ========================================================================= */
const PotentialWellVisualizer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [quantumN, setQuantumN] = useState<number>(1);
  const [wellType, setWellType] = useState<"infinite" | "finite">("infinite");
  const [wellWidthL, setWellWidthL] = useState<number>(0.5);
  const [barrierU0] = useState<number>(50);
  const [displayMode, setDisplayMode] = useState<"both" | "psi" | "prob">("both");
  const [integrationRange, setIntegrationRange] = useState<[number, number]>([0.2, 0.8]);
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 600, height: 300 });

  // Calculations
  const massElectron = 9.109e-31;
  const hbar = 1.05457e-34;
  const qe = 1.602e-19;
  const L_meters = wellWidthL * 1e-9;
  
  // Infinite square well energy: E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2) in eV
  const e1_Joules = (Math.PI * Math.PI * hbar * hbar) / (2 * massElectron * L_meters * L_meters);
  const e1_eV = e1_Joules / qe;
  const currentEnergy_eV = (quantumN * quantumN * e1_eV).toFixed(2);

  // Analytical integral of sin^2(n*pi*x/L) between x1 and x2
  // Integral: [x/2 - sin(2*n*pi*x/L)/(4*n*pi/L)] * (2/L)
  const calcProbability = (x1Frac: number, x2Frac: number, n: number) => {
    const F = (u: number) => u - Math.sin(2 * Math.PI * n * u) / (2 * Math.PI * n);
    const prob = F(x2Frac) - F(x1Frac);
    return Math.max(0, Math.min(1, prob)) * 100;
  };

  const currentProbability = calcProbability(integrationRange[0], integrationRange[1], quantumN).toFixed(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.max(260, Math.floor(el.clientWidth || 600));
      const h = w < 480 ? 250 : 300;
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = size;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, width, height);

    const wellLeft = width * 0.2;
    const wellRight = width * 0.8;
    const wellWidthPx = wellRight - wellLeft;
    const groundY = height * 0.82;
    const topY = height * 0.16;

    ctx.fillStyle = wellType === "infinite" ? "#0f172a" : "#1e1b4b";
    ctx.fillRect(0, topY, wellLeft, groundY - topY);
    ctx.fillRect(wellRight, topY, width - wellRight, groundY - topY);

    ctx.strokeStyle = wellType === "infinite" ? "#64748b" : "#818cf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(wellLeft, topY);
    ctx.lineTo(wellLeft, groundY);
    ctx.lineTo(wellRight, groundY);
    ctx.lineTo(wellRight, topY);
    ctx.lineTo(width, topY);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 11px JetBrains Mono, monospace";
    ctx.fillText("x=0", wellLeft - 12, groundY + 20);
    ctx.fillText(`x=L (${wellWidthL}nm)`, Math.min(width - 96, wellRight - 28), groundY + 20);

    if (wellType === "infinite") {
      ctx.fillText("U=∞", Math.max(8, wellLeft / 2 - 14), (topY + groundY) / 2);
      ctx.fillText("U=∞", Math.min(width - 36, wellRight + 12), (topY + groundY) / 2);
    } else {
      ctx.fillText(`U₀=${barrierU0}eV`, 8, topY - 8);
      ctx.fillText(`U₀=${barrierU0}eV`, Math.max(8, width - 74), topY - 8);
    }

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(wellLeft, groundY);
    ctx.lineTo(wellRight, groundY);
    ctx.stroke();

    const x1Px = wellLeft + integrationRange[0] * wellWidthPx;
    const x2Px = wellLeft + integrationRange[1] * wellWidthPx;

    ctx.fillStyle = "rgba(99, 102, 241, 0.15)";
    ctx.fillRect(x1Px, topY, x2Px - x1Px, groundY - topY);
    ctx.strokeStyle = "rgba(129, 140, 248, 0.4)";
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(x1Px, topY, x2Px - x1Px, groundY - topY);
    ctx.setLineDash([]);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const classicalY = groundY - 45;
    ctx.moveTo(wellLeft, classicalY);
    ctx.lineTo(wellRight, classicalY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (displayMode === "both" || displayMode === "psi") {
      ctx.beginPath();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;

      const waveAmp = Math.min(54, (groundY - topY) * 0.28);
      for (let x = wellLeft; x <= wellRight; x += 1.5) {
        const u = (x - wellLeft) / wellWidthPx;
        const psi = Math.sin(quantumN * Math.PI * u);
        const y = (topY + groundY) / 2 - psi * waveAmp;
        if (x === wellLeft) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (wellType === "finite") {
        ctx.beginPath();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        for (let x = 0; x <= wellLeft; x += 1.5) {
          const dx = (wellLeft - x) / 22;
          const tail = Math.exp(-dx) * Math.sin(quantumN * Math.PI * 0.05);
          const y = (topY + groundY) / 2 - tail * waveAmp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.beginPath();
        for (let x = wellRight; x <= width; x += 1.5) {
          const dx = (x - wellRight) / 22;
          const tail = Math.exp(-dx) * Math.sin(quantumN * Math.PI * 0.95);
          const y = (topY + groundY) / 2 - tail * waveAmp;
          if (x === wellRight) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    if (displayMode === "both" || displayMode === "prob") {
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2.5;
      ctx.fillStyle = "rgba(168, 85, 247, 0.2)";

      const probHeight = Math.min(90, (groundY - topY) * 0.48);
      ctx.beginPath();
      ctx.moveTo(wellLeft, groundY);
      for (let x = wellLeft; x <= wellRight; x += 1.5) {
        const u = (x - wellLeft) / wellWidthPx;
        const psi = Math.sin(quantumN * Math.PI * u);
        const probDensity = psi * psi;
        const y = groundY - probDensity * probHeight;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(wellRight, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    const numNodes = quantumN - 1;
    ctx.fillStyle = "#f43f5e";
    for (let k = 1; k <= numNodes; k++) {
      const nodeX = wellLeft + (k / quantumN) * wellWidthPx;
      ctx.beginPath();
      ctx.arc(nodeX, groundY, 3.5, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.font = "11px JetBrains Mono, monospace";
    if (displayMode === "both" || displayMode === "psi") {
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("— ψ_n(x)", 12, 20);
    }
    if (displayMode === "both" || displayMode === "prob") {
      ctx.fillStyle = "#a855f7";
      ctx.fillText("■ |ψ_n|²", 88, 20);
    }
    ctx.fillStyle = "#f43f5e";
    ctx.fillText(`• ${numNodes} Nodes`, 166, 20);
  }, [quantumN, wellType, wellWidthL, barrierU0, displayMode, integrationRange, size]);

  return (
    <div className="space-y-4">
      {/* Canvas + Non-Overlapping Stat Strip */}
      <div className="rounded-xl overflow-hidden border border-slate-800/80 bg-slate-950">
        <div ref={containerRef} className="w-full">
          <canvas
            ref={canvasRef}
            style={{ width: `${size.width}px`, height: `${size.height}px` }}
            className="block"
          />
        </div>

        <div className="border-t border-slate-800/80 bg-slate-950/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <div>
            <span className="text-indigo-400 font-bold">State n={quantumN}:</span>{" "}
            <span className="text-slate-200">E_{quantumN} = {currentEnergy_eV} eV</span>
            <span className="text-slate-600 mx-2">|</span>
            <span className="text-cyan-400 font-bold">E₁ = {e1_eV.toFixed(2)} eV</span>
          </div>

          <div className="text-indigo-300">
            <span>P({integrationRange[0]}L &le; x &le; {integrationRange[1]}L) = </span>
            <strong className="text-amber-300">{currentProbability}%</strong>
          </div>
        </div>
      </div>

      {/* Control Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="min-w-0 space-y-2.5">
          <span className="font-mono text-slate-400 uppercase text-xs font-bold block">
            Quantum State (n)
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQuantumN(n)}
                className={`py-2 rounded-lg font-mono font-bold text-xs transition-colors tabular-nums ${
                  quantumN === n
                    ? "bg-indigo-600 text-white border border-indigo-400"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                n={n}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 font-medium block">Potential Profile</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setWellType("infinite")}
                className={`py-1.5 px-2 rounded-lg font-mono text-xs font-bold transition-colors ${
                  wellType === "infinite"
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/50"
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                Infinite
              </button>
              <button
                type="button"
                onClick={() => setWellType("finite")}
                className={`py-1.5 px-2 rounded-lg font-mono text-xs font-bold transition-colors ${
                  wellType === "finite"
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/50"
                    : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                Finite ({barrierU0} eV)
              </button>
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-3 pt-3 border-t border-slate-800/70 md:pt-0 md:border-t-0">
          <span className="font-mono text-slate-400 uppercase text-xs font-bold block">
            Well Geometry &amp; Probe
          </span>
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5">
              <span>Well Width (L)</span>
              <span className="font-mono text-indigo-300 tabular-nums">{wellWidthL.toFixed(2)} nm</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="2.0"
              step="0.05"
              value={wellWidthL}
              onChange={(e) => setWellWidthL(Number(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-800 rounded-lg h-1.5"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5">
              <span>Probe [{integrationRange[0]}L, {integrationRange[1]}L]</span>
              <span className="font-mono text-amber-300 tabular-nums">{currentProbability}%</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="range"
                min="0"
                max={integrationRange[1] - 0.05}
                step="0.05"
                value={integrationRange[0]}
                onChange={(e) => setIntegrationRange([Number(e.target.value), integrationRange[1]])}
                className="w-full accent-indigo-500 bg-slate-800 rounded-lg h-1.5"
              />
              <input
                type="range"
                min={integrationRange[0] + 0.05}
                max="1.0"
                step="0.05"
                value={integrationRange[1]}
                onChange={(e) => setIntegrationRange([integrationRange[0], Number(e.target.value)])}
                className="w-full accent-indigo-500 bg-slate-800 rounded-lg h-1.5"
              />
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-3 pt-3 border-t border-slate-800/70 md:pt-0 md:border-t-0">
          <span className="font-mono text-slate-400 uppercase text-xs font-bold block">
            Plot Mode &amp; Equations
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setDisplayMode("both")}
              className={`py-1.5 px-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                displayMode === "both"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/50"
                  : "bg-slate-900 text-slate-400 border border-slate-800"
              }`}
            >
              Both
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode("psi")}
              className={`py-1.5 px-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                displayMode === "psi"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/50"
                  : "bg-slate-900 text-slate-400 border border-slate-800"
              }`}
            >
              &psi;_n(x)
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode("prob")}
              className={`py-1.5 px-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                displayMode === "prob"
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/50"
                  : "bg-slate-900 text-slate-400 border border-slate-800"
              }`}
            >
              |&psi;|²
            </button>
          </div>

          <div className="pt-2.5 border-t border-slate-800/70 text-xs text-slate-300 space-y-1 font-mono">
            <div>&bull; &psi;_n(x) = &radic;(2/L) sin(n&pi;x / L)</div>
            <div>&bull; E_n = (n² h²) / (8mL²) = n² E₁</div>
            <div>&bull; Even states have a node at x = L/2</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   3. QUANTUM TUNNELING VISUALIZER
   ========================================================================= */
const TunnelingVisualizer: React.FC = () => {
  const [energyE, setEnergyE] = useState<number>(4.0); // eV
  const [barrierU0, setBarrierU0] = useState<number>(6.0); // eV
  const [barrierWidth, setBarrierWidth] = useState<number>(0.3); // nm

  const hbar = 1.05457e-34;
  const massElectron = 9.109e-31;
  const qe = 1.602e-19;

  // Gamma = sqrt(2m(U0 - E)) / hbar
  const deltaE_Joules = Math.max(0.1, barrierU0 - energyE) * qe;
  const gamma = Math.sqrt(2 * massElectron * deltaE_Joules) / hbar;
  const widthMeters = barrierWidth * 1e-9;
  const exponent = 2 * gamma * widthMeters;
  const transmission = Math.min(1, Math.max(1e-6, Math.exp(-exponent)));
  const transmissionPercent = (transmission * 100).toFixed(3);
  const penetrationDepth_nm = ((1 / (2 * gamma)) * 1e9).toFixed(3);

  return (
    <div className="space-y-4">
      {/* Visual Canvas Card */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-emerald-400 font-bold">Transmission Coefficient: T &approx; {transmissionPercent}%</span>
          <span className="text-cyan-400 font-bold">Penetration Depth &delta; = {penetrationDepth_nm} nm</span>
        </div>

        {/* Barrier Diagram SVG */}
        <div className="h-44 w-full bg-slate-900 rounded-lg p-3 relative overflow-hidden border border-slate-800 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 500 160">
            {/* Barrier Box */}
            <rect x="200" y="30" width="100" height="110" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
            <text x="250" y="22" fill="#34d399" fontSize="11" textAnchor="middle" fontFamily="monospace">
              U₀ = {barrierU0} eV (Width a = {barrierWidth} nm)
            </text>

            {/* Incident Wave (Region I) */}
            <path
              d="M 20 85 Q 40 45 60 85 T 100 85 T 140 85 T 180 85 T 200 85"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
            />
            <text x="100" y="145" fill="#38bdf8" fontSize="10" textAnchor="middle" fontFamily="monospace">
              Region I: ψ_I (Incident + Reflected)
            </text>

            {/* Evanescent Decaying Wave inside barrier (Region II) */}
            <path
              d="M 200 85 Q 230 87 260 98 T 300 115"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            <text x="250" y="85" fill="#fbbf24" fontSize="10" textAnchor="middle" fontFamily="monospace">
              ψ_II &prop; e^{"-γx"}
            </text>

            {/* Transmitted Wave (Region III) */}
            <path
              d="M 300 115 Q 320 102 340 115 T 380 115 T 420 115 T 460 115 T 480 115"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
            />
            <text x="390" y="145" fill="#10b981" fontSize="10" textAnchor="middle" fontFamily="monospace">
              Region III: ψ_III (Transmitted: T={transmissionPercent}%)
            </text>
          </svg>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs">
        <div>
          <div className="flex justify-between text-slate-300 mb-1">
            <span>Particle Energy (E):</span>
            <span className="font-mono text-emerald-300">{energyE.toFixed(1)} eV</span>
          </div>
          <input
            type="range"
            min="1.0"
            max={barrierU0 - 0.2}
            step="0.1"
            value={energyE}
            onChange={(e) => setEnergyE(Number(e.target.value))}
            className="w-full accent-emerald-500 bg-slate-800 rounded-lg h-1.5"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-300 mb-1">
            <span>Barrier Height (U₀):</span>
            <span className="font-mono text-emerald-300">{barrierU0.toFixed(1)} eV</span>
          </div>
          <input
            type="range"
            min="4.0"
            max="12.0"
            step="0.2"
            value={barrierU0}
            onChange={(e) => setBarrierU0(Number(e.target.value))}
            className="w-full accent-emerald-500 bg-slate-800 rounded-lg h-1.5"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-300 mb-1">
            <span>Barrier Width (a):</span>
            <span className="font-mono text-emerald-300">{barrierWidth.toFixed(2)} nm</span>
          </div>
          <input
            type="range"
            min="0.05"
            max="0.8"
            step="0.02"
            value={barrierWidth}
            onChange={(e) => setBarrierWidth(Number(e.target.value))}
            className="w-full accent-emerald-500 bg-slate-800 rounded-lg h-1.5"
          />
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. BLACKBODY VISUALIZER
   ========================================================================= */
const BlackbodyVisualizer: React.FC = () => {
  const [temperature, setTemperature] = useState<number>(5500);

  const lambdaMax_nm = (2.898e6 / temperature).toFixed(0);
  const totalPowerRel = Math.pow(temperature / 5778, 4).toFixed(2);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2 tabular-nums">
          <span className="text-amber-400 font-bold">T = {temperature} K</span>
          <span className="text-cyan-400 font-bold">&lambda;_max = {lambdaMax_nm} nm</span>
          <span className="text-rose-400 font-bold">P &prop; T⁴ ({totalPowerRel}&times; Sun)</span>
        </div>

        <div className="h-44 w-full bg-slate-900/70 rounded-lg p-2 relative overflow-hidden border border-slate-800/80">
          <svg className="w-full h-full" viewBox="0 0 500 160">
            <defs>
              <linearGradient id="spectrumGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7e22ce" />
                <stop offset="15%" stopColor="#3b82f6" />
                <stop offset="30%" stopColor="#10b981" />
                <stop offset="45%" stopColor="#eab308" />
                <stop offset="60%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
            </defs>
            <rect x="50" y="140" width="420" height="8" fill="url(#spectrumGradient)" rx="3" />
            <text x="50" y="156" fill="#94a3b8" fontSize="9" fontFamily="monospace">100 nm (UV)</text>
            <text x="210" y="156" fill="#94a3b8" fontSize="9" fontFamily="monospace">500 nm (Visible)</text>
            <text x="415" y="156" fill="#94a3b8" fontSize="9" fontFamily="monospace">1500 nm (IR)</text>

            <path
              d={`M 50 140 Q ${Math.min(350, Math.max(90, parseInt(lambdaMax_nm) / 3.5))} ${Math.max(20, 140 - (temperature / 5500) * 110)} 450 135`}
              fill="rgba(245, 158, 11, 0.2)"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />
            <path
              d="M 80 15 Q 120 70 450 132"
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text x="125" y="30" fill="#ef4444" fontSize="10" fontFamily="monospace">Rayleigh-Jeans (UV Catastrophe)</text>
            <text x="320" y="65" fill="#f59e0b" fontSize="10" fontFamily="monospace">Planck Quantum Law</text>
          </svg>
        </div>
      </div>

      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex justify-between text-slate-300 mb-1.5">
          <span>Cavity Temperature (T)</span>
          <span className="font-mono text-amber-300 tabular-nums">{temperature} K</span>
        </div>
        <input
          type="range"
          min="1500"
          max="9500"
          step="100"
          value={temperature}
          onChange={(e) => setTemperature(Number(e.target.value))}
          className="w-full accent-amber-500 bg-slate-800 rounded-lg h-1.5"
        />
      </div>
    </div>
  );
};

/* =========================================================================
   5. COMPTON SCATTERING VISUALIZER
   ========================================================================= */
const ComptonVisualizer: React.FC = () => {
  const [angleDeg, setAngleDeg] = useState<number>(90);

  const lambdaC = 0.0243;
  const thetaRad = (angleDeg * Math.PI) / 180;
  const deltaLambda = (lambdaC * (1 - Math.cos(thetaRad))).toFixed(4);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2 tabular-nums">
          <span className="text-rose-400 font-bold">Angle &theta; = {angleDeg}&deg;</span>
          <span className="text-cyan-400 font-bold">&Delta;&lambda; = {deltaLambda} &Aring;</span>
          <span className="text-amber-400 font-bold">&lambda;_c = 0.0243 &Aring;</span>
        </div>

        <div className="h-44 w-full bg-slate-900/70 rounded-lg p-2 relative overflow-hidden border border-slate-800/80 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 400 160">
            <circle cx="180" cy="80" r="8" fill="#3b82f6" />
            <text x="180" y="105" fill="#93c5fd" fontSize="10" textAnchor="middle" fontFamily="monospace">e⁻ (m₀c²)</text>

            <line x1="40" y1="80" x2="165" y2="80" stroke="#f43f5e" strokeWidth="2.5" />
            <text x="100" y="70" fill="#f43f5e" fontSize="10" textAnchor="middle" fontFamily="monospace">hf (λ)</text>

            {(() => {
              const rad = (angleDeg * Math.PI) / 180;
              const x2 = 180 + Math.cos(rad) * 110;
              const y2 = 80 - Math.sin(rad) * 60;
              return (
                <>
                  <line x1="180" y1="80" x2={x2} y2={y2} stroke="#fb7185" strokeWidth="2" strokeDasharray="3 2" />
                  <circle cx={x2} cy={y2} r="4" fill="#fb7185" />
                  <text x={Math.min(345, x2 + 10)} y={Math.max(16, y2)} fill="#fb7185" fontSize="10" fontFamily="monospace">hf&apos; (λ&apos;)</text>
                </>
              );
            })()}
          </svg>
        </div>
      </div>

      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex justify-between text-slate-300 mb-1.5">
          <span>Scattering Angle (&theta;)</span>
          <span className="font-mono text-rose-300 tabular-nums">{angleDeg}&deg;</span>
        </div>
        <input
          type="range"
          min="0"
          max="180"
          value={angleDeg}
          onChange={(e) => setAngleDeg(Number(e.target.value))}
          className="w-full accent-rose-500 bg-slate-800 rounded-lg h-1.5"
        />
      </div>
    </div>
  );
};

/* =========================================================================
   6. PHOTOELECTRIC EFFECT VISUALIZER
   ========================================================================= */
const PhotoelectricVisualizer: React.FC = () => {
  const [wavelength, setWavelength] = useState<number>(300);
  const [workFunction, setWorkFunction] = useState<number>(2.3);

  const photonEnergy = (1240 / wavelength).toFixed(2);
  const kMax = Math.max(0, parseFloat(photonEnergy) - workFunction).toFixed(2);
  const stoppingV = kMax;
  const isEjecting = parseFloat(photonEnergy) >= workFunction;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2 tabular-nums">
          <span className="text-yellow-400 font-bold">Photon E = {photonEnergy} eV</span>
          <span className="text-cyan-400 font-bold">Work Function &phi; = {workFunction} eV</span>
          <span className={`font-bold ${isEjecting ? "text-emerald-400" : "text-rose-400"}`}>
            {isEjecting ? `K_max = ${kMax} eV (Vs = ${stoppingV} V)` : "No Emission (E < φ)"}
          </span>
        </div>

        <div className="h-40 w-full bg-slate-900/70 rounded-lg p-3 relative overflow-hidden border border-slate-800/80 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 450 140">
            <rect x="80" y="25" width="20" height="90" fill="#475569" stroke="#94a3b8" rx="2" />
            <text x="90" y="130" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">Cathode (φ)</text>

            <rect x="350" y="25" width="20" height="90" fill="#334155" stroke="#64748b" rx="2" />
            <text x="360" y="130" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">Anode</text>

            <line x1="20" y1="40" x2="80" y2="70" stroke="#facc15" strokeWidth="3" />
            <text x="36" y="32" fill="#facc15" fontSize="10" fontFamily="monospace">hν ({wavelength} nm)</text>

            {isEjecting && (
              <>
                <circle cx="150" cy="70" r="4" fill="#38bdf8" />
                <line x1="100" y1="70" x2="250" y2="70" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="200" y="58" fill="#38bdf8" fontSize="10" fontFamily="monospace">v_max = √(2K/m)</text>
              </>
            )}
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="min-w-0">
          <div className="flex justify-between text-slate-300 mb-1.5">
            <span>Light Wavelength (&lambda;)</span>
            <span className="font-mono text-yellow-300 tabular-nums">{wavelength} nm</span>
          </div>
          <input
            type="range"
            min="150"
            max="700"
            value={wavelength}
            onChange={(e) => setWavelength(Number(e.target.value))}
            className="w-full accent-yellow-500 bg-slate-800 rounded-lg h-1.5"
          />
        </div>

        <div className="min-w-0">
          <div className="flex justify-between text-slate-300 mb-1.5">
            <span>Work Function (&phi;)</span>
            <span className="font-mono text-cyan-300 tabular-nums">{workFunction} eV</span>
          </div>
          <input
            type="range"
            min="1.5"
            max="5.0"
            step="0.1"
            value={workFunction}
            onChange={(e) => setWorkFunction(Number(e.target.value))}
            className="w-full accent-cyan-500 bg-slate-800 rounded-lg h-1.5"
          />
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   7. BOHR ATOM VISUALIZER
   ========================================================================= */
const BohrAtomVisualizer: React.FC = () => {
  const [initialN, setInitialN] = useState<number>(3);
  const [finalN, setFinalN] = useState<number>(2);

  const eI = (-13.6 / (initialN * initialN)).toFixed(2);
  const eF = (-13.6 / (finalN * finalN)).toFixed(2);
  const deltaE = (parseFloat(eI) - parseFloat(eF)).toFixed(2);
  const emittedLambda = parseFloat(deltaE) > 0 ? (1240 / parseFloat(deltaE)).toFixed(1) : "∞";

  const seriesName = finalN === 1 ? "Lyman (UV)" : finalN === 2 ? "Balmer (Visible)" : "Paschen (IR)";

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2 tabular-nums">
          <span className="text-purple-400 font-bold">Transition: n={initialN} &rarr; n={finalN}</span>
          <span className="text-cyan-400 font-bold">&Delta;E = {deltaE} eV</span>
          <span className="text-amber-400 font-bold">&lambda; = {emittedLambda} nm ({seriesName})</span>
        </div>

        <div className="h-44 w-full bg-slate-900/70 rounded-lg p-2 relative overflow-hidden border border-slate-800/80 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 300 160">
            <circle cx="150" cy="80" r="6" fill="#ef4444" />
            <text x="150" y="83" fill="#ffffff" fontSize="6" textAnchor="middle" fontWeight="bold">+e</text>

            <circle cx="150" cy="80" r="22" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />
            <circle cx="150" cy="80" r="42" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" />
            <circle cx="150" cy="80" r="62" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />

            <circle cx="150" cy={Math.max(12, 80 - initialN * 14)} r="4" fill="#a855f7" />
            <text x="162" y={Math.max(16, 80 - initialN * 14)} fill="#c084fc" fontSize="9" fontFamily="monospace">e⁻ (n={initialN})</text>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="min-w-0">
          <label className="text-slate-300 mb-1.5 block">Initial Level (n_i)</label>
          <div className="flex gap-1.5">
            {[2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                disabled={n <= finalN}
                onClick={() => setInitialN(n)}
                className={`flex-1 py-1.5 rounded-lg font-mono text-xs tabular-nums disabled:opacity-30 ${
                  initialN === n ? "bg-purple-600 text-white" : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                n={n}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <label className="text-slate-300 mb-1.5 block">Final Level (n_f)</label>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setFinalN(n);
                  if (initialN <= n) setInitialN(n + 1);
                }}
                className={`flex-1 py-1.5 rounded-lg font-mono text-xs tabular-nums ${
                  finalN === n ? "bg-cyan-600 text-white" : "bg-slate-900 text-slate-400 border border-slate-800"
                }`}
              >
                n={n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   8. SPECIAL RELATIVITY VISUALIZER
   ========================================================================= */
const RelativityVisualizer: React.FC = () => {
  const [speedBeta, setSpeedBeta] = useState<number>(0.8);

  const gamma = 1 / Math.sqrt(Math.max(0.001, 1 - speedBeta * speedBeta));
  const timeDilationFactor = gamma.toFixed(3);
  const lengthContractionFactor = (1 / gamma).toFixed(3);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2 tabular-nums">
          <span className="text-blue-400 font-bold">v = {speedBeta} c</span>
          <span className="text-amber-400 font-bold">&gamma; = {timeDilationFactor}</span>
          <span className="text-emerald-400 font-bold">L/L₀ = {lengthContractionFactor}</span>
        </div>

        <div className="min-h-[148px] w-full bg-slate-900/70 rounded-lg p-3 relative overflow-hidden border border-slate-800/80 flex flex-wrap items-center justify-around gap-4 tabular-nums">
          <div className="text-center space-y-1.5">
            <div className="text-xs font-mono text-slate-300">Rest Frame S&apos; (&Delta;t_p)</div>
            <div className="w-24 h-20 border border-slate-700 bg-slate-950 rounded-lg flex flex-col justify-between items-center py-1.5 mx-auto">
              <div className="w-14 h-1 bg-slate-600 rounded" />
              <div className="text-xs font-mono text-blue-400">&Delta;t_p = 1.0 s</div>
              <div className="w-14 h-1 bg-slate-600 rounded" />
            </div>
          </div>

          <div className="text-center space-y-1.5">
            <div className="text-xs font-mono text-slate-300">Lab Frame S (&Delta;t = &gamma;&Delta;t_p)</div>
            <div className="w-32 h-20 border border-blue-900 bg-slate-950 rounded-lg flex flex-col justify-between items-center py-1.5 mx-auto">
              <div className="w-24 h-1 bg-blue-500 rounded" />
              <div className="text-xs font-mono text-amber-400">&Delta;t = {timeDilationFactor} s</div>
              <div className="w-24 h-1 bg-blue-500 rounded" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex justify-between text-slate-300 mb-1.5">
          <span>Velocity Ratio (v/c)</span>
          <span className="font-mono text-blue-300 tabular-nums">{speedBeta} c</span>
        </div>
        <input
          type="range"
          min="0.0"
          max="0.99"
          step="0.01"
          value={speedBeta}
          onChange={(e) => setSpeedBeta(Number(e.target.value))}
          className="w-full accent-blue-500 bg-slate-800 rounded-lg h-1.5"
        />
      </div>
    </div>
  );
};
