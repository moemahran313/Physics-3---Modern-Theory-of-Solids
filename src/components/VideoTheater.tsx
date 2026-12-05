import React, { useState, useEffect } from "react";
import { VIDEO_THEATER_LECTURES } from "../lib/reflibData";
import { 
  Tv, 
  ExternalLink, 
  Clock, 
  ChevronRight 
} from "lucide-react";

interface VideoTheaterProps {
  focusItemId?: string | null;
}

export const VideoTheater: React.FC<VideoTheaterProps> = ({ focusItemId }) => {
  const [selectedLectureId, setSelectedLectureId] = useState<string>(VIDEO_THEATER_LECTURES[0].id);

  useEffect(() => {
    if (!focusItemId) return;
    if (VIDEO_THEATER_LECTURES.some((l) => l.id === focusItemId)) {
      setSelectedLectureId(focusItemId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [focusItemId]);

  const activeLecture = VIDEO_THEATER_LECTURES.find(l => l.id === selectedLectureId) || VIDEO_THEATER_LECTURES[0];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Theater Header */}
      <div className="sm:p-6 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 pb-4 border-b border-slate-800/80 sm:border-b flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-red-400 font-semibold flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5" />
              <span>Physics 3 Video Theater</span>
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="tabular-nums">10 Department Lectures</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Video Dashboard &amp; Lecture Portal
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Stream full Modern Academy Physics 3 lectures with syllabus timestamps and exam takeaways.
          </p>
        </div>

        <a
          href="https://www.youtube.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors shrink-0 min-h-[44px] self-start md:self-auto"
        >
          <span>Open YouTube Portal</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Main Video Player & Playlist Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left 8 cols: Video Player & Active Lecture Summary */}
        <div className="lg:col-span-8 min-w-0 space-y-4">
          {/* Responsive 16:9 Video Container */}
          <div className="aspect-video w-full rounded-xl sm:rounded-2xl overflow-hidden bg-black border border-slate-800/80 relative">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${activeLecture.youtubeId}?autoplay=0&rel=0`}
              title={activeLecture.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>

          {/* Video Metadata */}
          <div className="sm:p-5 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 py-3 border-b border-slate-800/70 sm:border-b space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 pb-3">
              <div className="min-w-0">
                <span className="text-xs font-mono text-indigo-400 block">
                  {activeLecture.chapter}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {activeLecture.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="flex items-center gap-1.5 text-xs text-slate-300 font-mono tabular-nums px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{activeLecture.duration || "Full Lecture"}</span>
                </span>
                <a
                  href={activeLecture.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  title="Watch on YouTube in new tab"
                  aria-label={`Watch ${activeLecture.title} on YouTube in new tab`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <p className="text-[15px] sm:text-base text-slate-200 leading-[1.65]">
              {activeLecture.description}
            </p>

            {/* Topics Covered */}
            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-bold text-slate-400 uppercase font-mono block">
                Topics &amp; Derivations Covered:
              </span>
              <p className="text-sm text-indigo-300 leading-relaxed">
                {activeLecture.topicsCovered.join(" · ")}
              </p>
            </div>
          </div>
        </div>

        {/* Right 4 cols: Lecture Playlist Navigator */}
        <div className="lg:col-span-4 min-w-0 space-y-3">
          <div className="sm:p-4 sm:rounded-2xl sm:bg-slate-900/70 sm:border sm:border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/70 pb-2">
              <span className="text-xs font-bold uppercase font-mono tracking-wider text-slate-300">
                Curriculum Playlist
              </span>
              <span className="text-xs font-mono tabular-nums text-indigo-400">
                10 Videos
              </span>
            </div>

            <div className="divide-y divide-slate-800/60 sm:divide-y-0 sm:space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {VIDEO_THEATER_LECTURES.map((lecture) => {
                const isCurrent = lecture.id === selectedLectureId;
                return (
                  <button
                    key={lecture.id}
                    type="button"
                    onClick={() => setSelectedLectureId(lecture.id)}
                    className={`w-full text-left py-3 sm:p-3 sm:rounded-xl sm:border transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isCurrent
                        ? "bg-red-600/10 sm:border-red-500/50"
                        : "sm:bg-slate-950/80 sm:border-slate-800/80 hover:bg-slate-900/90 sm:hover:border-slate-700"
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold font-mono tabular-nums text-xs shrink-0 mt-0.5 ${
                      isCurrent ? "bg-red-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}>
                      {lecture.lectureNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs text-slate-400 font-mono block truncate">
                        {lecture.chapter.split(":")[0]}
                      </span>
                      <h3 className={`text-sm font-semibold leading-snug line-clamp-2 ${
                        isCurrent ? "text-white font-bold" : "text-slate-200"
                      }`}>
                        {lecture.title.split(": ")[1] || lecture.title}
                      </h3>
                      <span className="text-xs text-slate-400 font-mono tabular-nums mt-1 block">
                        {lecture.duration}
                      </span>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 mt-2 ${
                      isCurrent ? "text-red-400" : "text-slate-600"
                    }`} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
