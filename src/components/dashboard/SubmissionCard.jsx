// src/components/dashboard/SubmissionCard.jsx
import React from "react";
import { FileVideo, Image as ImageIcon, Calendar } from "lucide-react";

function isVideo(url = "") {
  return /\.(mp4|mov|avi|webm|mkv)/i.test(url);
}

export default function SubmissionCard({ submission }) {
  const { dayNumber, fileURL, timestamp } = submission;
  const video = isVideo(fileURL);
  const dateStr = timestamp?.toDate
    ? timestamp.toDate().toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "—";

  return (
    <div className="card overflow-hidden group">
      {/* Preview */}
      <div className="relative h-36 bg-slate-100">
        {video ? (
          <video
            src={fileURL}
            className="w-full h-full object-cover"
            muted
            playsInline
            onMouseEnter={(e) => e.target.play()}
            onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
          />
        ) : (
          <img
            src={fileURL}
            alt={`Day ${dayNumber} submission`}
            className="w-full h-full object-cover"
          />
        )}
        {/* Overlay */}
        <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/10 transition-colors" />
        <div className="absolute top-2 left-2">
          <span className="badge bg-white/90 text-slate-700 text-xs shadow-sm">
            {video
              ? <><FileVideo className="w-3 h-3 text-slate-500" /> Video</>
              : <><ImageIcon className="w-3 h-3 text-slate-500" /> Photo</>}
          </span>
        </div>
      </div>

      <div className="p-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800">Day {dayNumber}</p>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
            <Calendar className="w-3 h-3" /> {dateStr}
          </p>
        </div>
        <a
          href={fileURL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-brand-600 hover:underline font-medium"
        >
          View
        </a>
      </div>
    </div>
  );
}
