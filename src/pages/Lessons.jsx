// src/pages/Lessons.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Lock, CheckCircle2, ChevronRight, Upload } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { firestoreHelpers, where, orderBy } from "../hooks/useFirestore";
import LoadingSpinner from "../components/shared/LoadingSpinner";

export default function Lessons() {
  const { userProfile } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const currentDay = userProfile?.progressDay || 1;

  useEffect(() => {
    async function fetchData() {
      try {
        const [ls, subs] = await Promise.all([
          firestoreHelpers.getAll("lessons", [orderBy("dayNumber", "asc")]),
          firestoreHelpers.getAll("submissions", [
            where("userId", "==", userProfile.id),
          ]),
        ]);
        setLessons(ls);
        setSubmissions(subs);
        // Auto-select today's lesson
        const today = ls.find((l) => l.dayNumber === currentDay);
        if (today) setSelected(today);
        else if (ls.length > 0) setSelected(ls[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (userProfile) fetchData();
  }, [userProfile, currentDay]);

  if (loading) return <LoadingSpinner />;

  const submittedDays = new Set(submissions.map((s) => s.dayNumber));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 animate-fade-up">
        <h1 className="page-title">Lessons</h1>
        <p className="text-slate-500 text-sm mt-1">
          {currentDay - 1} of {lessons.length} lessons completed
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lesson List */}
        <div className="lg:col-span-1 space-y-2 animate-fade-up delay-100">
          {lessons.map((lesson) => {
            const isUnlocked = lesson.dayNumber <= currentDay;
            const isSubmitted = submittedDays.has(lesson.dayNumber);
            const isActive = selected?.id === lesson.id;
            const isToday = lesson.dayNumber === currentDay;

            return (
              <button
                key={lesson.id}
                onClick={() => isUnlocked && setSelected(lesson)}
                disabled={!isUnlocked}
                className={`w-full text-left p-3.5 rounded-xl border transition-all duration-150 flex items-center gap-3 ${
                  isActive
                    ? "bg-brand-50 border-brand-200 shadow-sm"
                    : isUnlocked
                    ? "bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                    : "bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                    isSubmitted
                      ? "bg-emerald-100 text-emerald-700"
                      : isActive
                      ? "bg-brand-500 text-white"
                      : isUnlocked
                      ? "bg-brand-100 text-brand-600"
                      : "bg-slate-200 text-slate-400"
                  }`}
                >
                  {isSubmitted ? <CheckCircle2 className="w-4 h-4" /> : lesson.dayNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className={`text-sm font-medium truncate ${isActive ? "text-brand-700" : "text-slate-800"}`}>
                      {lesson.title}
                    </p>
                    {isToday && (
                      <span className="badge bg-brand-100 text-brand-600 text-[10px] shrink-0">Today</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">Day {lesson.dayNumber}</p>
                </div>
                {!isUnlocked ? (
                  <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                ) : (
                  <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-brand-400" : "text-slate-300"}`} />
                )}
              </button>
            );
          })}

          {lessons.length === 0 && (
            <div className="card p-6 text-center">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No lessons available yet.</p>
            </div>
          )}
        </div>

        {/* Lesson Content */}
        <div className="lg:col-span-2 animate-fade-up delay-200">
          {selected ? (
            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="badge-blue">Day {selected.dayNumber}</span>
                {submittedDays.has(selected.dayNumber) && (
                  <span className="badge-green">
                    <CheckCircle2 className="w-3 h-3" /> Submitted
                  </span>
                )}
              </div>

              <h2 className="font-display text-2xl font-semibold text-slate-900 mb-4">
                {selected.title}
              </h2>

              <div className="prose prose-slate max-w-none">
                <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                  {selected.content}
                </div>
              </div>

              {/* Action */}
              {selected.dayNumber <= currentDay && !submittedDays.has(selected.dayNumber) && (
                <div className="mt-8 pt-6 border-t border-slate-100">
                  <div className="flex items-center gap-3 p-4 bg-brand-50 rounded-xl">
                    <Upload className="w-5 h-5 text-brand-600 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-brand-800">
                        Ready to submit your homework?
                      </p>
                      <p className="text-xs text-brand-600 mt-0.5">
                        Upload a photo or video of your practice
                      </p>
                    </div>
                    <Link
                      to={`/submit?day=${selected.dayNumber}`}
                      className="btn-primary text-sm py-2 shrink-0"
                    >
                      Submit
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500">Select a lesson to view its content</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
