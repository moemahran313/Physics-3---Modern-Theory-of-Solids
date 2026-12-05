import React, { useEffect, useState } from "react";
import { WifiOff, Wifi } from "lucide-react";

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 3500);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setShowReconnected(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="print:hidden fixed top-2 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-xl bg-amber-500/95 text-slate-950 text-xs font-semibold shadow-lg backdrop-blur-sm flex items-center gap-2 border border-amber-400">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>Offline Mode: Loaded sheets &amp; constants remain usable.</span>
      </div>
    );
  }

  if (showReconnected) {
    return (
      <div className="print:hidden fixed top-2 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-xl bg-emerald-600/95 text-white text-xs font-semibold shadow-lg backdrop-blur-sm flex items-center gap-2 border border-emerald-400">
        <Wifi className="w-3.5 h-3.5 shrink-0" />
        <span>Connected: Online sync active.</span>
      </div>
    );
  }

  return null;
};
