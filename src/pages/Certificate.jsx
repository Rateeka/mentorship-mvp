// src/pages/Certificate.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Download, Lock, CheckCircle2, Clock, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { firestoreHelpers, where } from "../hooks/useFirestore";
import { generateCertificate } from "../utils/certificate";
import toast from "react-hot-toast";

export default function Certificate() {
  const { userProfile } = useAuth();
  const [finalProject, setFinalProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function fetch() {
      try {
        const projects = await firestoreHelpers.getAll("finalProjects", [
          where("userId", "==", userProfile.id),
        ]);
        if (projects.length > 0) setFinalProject(projects[0]);
      } catch {}
      finally { setLoading(false); }
    }
    if (userProfile) fetch();
  }, [userProfile]);

  const handleDownload = async () => {
    setGenerating(true);
    try {
      generateCertificate(userProfile.name);
      toast.success("Certificate downloaded!");
    } catch {
      toast.error("Failed to generate certificate");
    } finally {
      setGenerating(false);
    }
  };

  const currentDay = userProfile?.progressDay || 1;
  const certified = userProfile?.certified;
  const programComplete = currentDay > 21;
  const hasSubmittedFinal = !!finalProject;

  const steps = [
    { label: "Complete all 21 days", done: programComplete },
    { label: "Submit final project", done: hasSubmittedFinal },
    { label: "Admin review & approval", done: certified },
    { label: "Download certificate", done: certified },
  ];

  if (loading) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 animate-fade-up">
        <h1 className="page-title">Certificate</h1>
        <p className="text-slate-500 text-sm mt-1">
          Complete all requirements to earn your certificate of completion
        </p>
      </div>

      {/* Certificate Preview */}
      <div className={`card p-8 mb-6 text-center animate-fade-up delay-100 ${certified ? "bg-gradient-to-br from-brand-600 to-brand-700 text-white" : ""}`}>
        <div className={`w-20 h-20 rounded-3xl mx-auto mb-4 flex items-center justify-center ${certified ? "bg-white/20" : "bg-amber-100"}`}>
          <Award className={`w-10 h-10 ${certified ? "text-white" : "text-amber-500"}`} />
        </div>

        {certified ? (
          <>
            <h2 className="font-display text-2xl font-semibold mb-2">
              Congratulations, {userProfile?.name?.split(" ")[0]}! 🎉
            </h2>
            <p className="text-brand-100 text-sm mb-6">
              You have successfully completed the 21-Day Mentorship Program
            </p>
            <button
              onClick={handleDownload}
              disabled={generating}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-brand-700 font-semibold rounded-xl hover:bg-brand-50 transition-colors shadow-md"
            >
              {generating ? (
                <>
                  <span className="w-4 h-4 border-2 border-brand-300 border-t-brand-600 rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Download Certificate (PDF)
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <h2 className="font-display text-xl font-semibold text-slate-800 mb-2">
              Your Certificate
            </h2>
            <p className="text-slate-500 text-sm mb-4">
              Complete all the steps below to unlock your certificate
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl">
              <Lock className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-500 font-medium">Locked</span>
            </div>
          </>
        )}
      </div>

      {/* Steps */}
      <div className="card p-6 animate-fade-up delay-200">
        <h3 className="section-title mb-4">Certification Checklist</h3>
        <div className="space-y-3">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${step.done ? "bg-emerald-100" : "bg-slate-100"}`}>
                {step.done
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  : <Clock className="w-4 h-4 text-slate-400" />
                }
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${step.done ? "text-emerald-800 line-through" : "text-slate-700"}`}>
                  {step.label}
                </p>
              </div>
              {step.done && (
                <span className="badge-green text-xs">Done</span>
              )}
            </div>
          ))}
        </div>

        {/* CTA for next step */}
        <div className="mt-5 pt-5 border-t border-slate-100">
          {!programComplete ? (
            <Link to="/lessons" className="btn-primary w-full justify-center">
              Continue Learning — Day {currentDay}
            </Link>
          ) : !hasSubmittedFinal ? (
            <Link to="/final-submission" className="btn-primary w-full justify-center">
              <Star className="w-4 h-4" /> Submit Final Project
            </Link>
          ) : !certified ? (
            <div className="text-center p-4 bg-amber-50 rounded-xl">
              <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1" />
              <p className="text-sm font-medium text-amber-800">Awaiting Review</p>
              <p className="text-xs text-amber-600 mt-0.5">
                Your final project is being reviewed. You'll be certified soon!
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
