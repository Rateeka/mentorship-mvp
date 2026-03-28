// src/components/shared/LoadingSpinner.jsx
import React from "react";
import { BookOpen } from "lucide-react";

export default function LoadingSpinner({ fullScreen = true, message = "Loading..." }) {
  const inner = (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center shadow-glow animate-pulse-slow">
          <BookOpen className="w-6 h-6 text-white" />
        </div>
        <div className="absolute inset-0 rounded-2xl border-2 border-brand-300 animate-ping opacity-40" />
      </div>
      <p className="text-sm text-slate-500 font-medium">{message}</p>
    </div>
  );

  if (!fullScreen) return inner;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-50/80 backdrop-blur-sm z-50">
      {inner}
    </div>
  );
}
