// src/pages/FinalSubmission.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, FileVideo, CheckCircle2, Star, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useStorage } from "../hooks/useStorage";
import { firestoreHelpers, where, serverTimestamp } from "../hooks/useFirestore";
import toast from "react-hot-toast";

export default function FinalSubmission() {
  const { userProfile, refreshProfile } = useAuth();
  const { upload, progress, uploading } = useStorage();
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existing, setExisting] = useState(null);
  const [loading, setLoading] = useState(true);

  const currentDay = userProfile?.progressDay || 1;
  const canSubmit = currentDay > 21;

  useEffect(() => {
    async function check() {
      try {
        const projects = await firestoreHelpers.getAll("finalProjects", [
          where("userId", "==", userProfile.id),
        ]);
        if (projects.length > 0) setExisting(projects[0]);
      } catch {
        // no existing submission
      } finally {
        setLoading(false);
      }
    }
    if (userProfile) check();
  }, [userProfile]);

  const handleFile = (f) => {
    if (!f) return;
    const videoTypes = ["video/mp4", "video/quicktime", "video/webm"];
    if (!videoTypes.includes(f.type)) {
      toast.error("Please upload a video file (MP4, MOV, WebM)");
      return;
    }
    const sizeMB = f.size / 1024 / 1024;
    if (sizeMB > 500) {
      toast.error("File too large. Max 500MB for final submission");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!file) { toast.error("Please select your final video"); return; }
    try {
      const path = `finalProjects/${userProfile.id}/${Date.now()}_${file.name}`;
      const fileURL = await upload(file, path);

      const data = {
        userId: userProfile.id,
        userName: userProfile.name,
        fileURL,
        certifiedStatus: false,
        submittedAt: serverTimestamp(),
      };

      if (existing) {
        await firestoreHelpers.update("finalProjects", existing.id, data);
      } else {
        await firestoreHelpers.add("finalProjects", data);
      }

      await refreshProfile();
      toast.success("Final project submitted! 🎉 Your mentor will review it shortly.");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please try again.");
    }
  };

  if (loading) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <Star className="w-5 h-5 text-amber-500" />
          <span className="text-sm font-medium text-amber-600 uppercase tracking-wide">Final Step</span>
        </div>
        <h1 className="page-title">Final Project Submission</h1>
        <p className="text-slate-500 text-sm mt-1">
          Compile all your learnings into one video and upload it here for certification review
        </p>
      </div>

      {/* Progress check */}
      {!canSubmit && (
        <div className="card p-5 mb-6 flex items-center gap-3 border-amber-200 bg-amber-50 animate-fade-up">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">Complete all 21 days first</p>
            <p className="text-xs text-amber-600 mt-0.5">
              You're on Day {currentDay}. Complete all daily lessons and submissions before submitting your final project.
            </p>
          </div>
        </div>
      )}

      {/* Already submitted */}
      {existing && (
        <div className="card p-5 mb-6 flex items-center gap-3 border-emerald-200 bg-emerald-50 animate-fade-up">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-emerald-800">
              {existing.certifiedStatus ? "Certified! ✨" : "Submitted & Under Review"}
            </p>
            <p className="text-xs text-emerald-600 mt-0.5">
              {existing.certifiedStatus
                ? "Congratulations! Head to your certificate page to download it."
                : "Your mentor is reviewing your final project. You'll be notified once certified."}
            </p>
          </div>
          {existing.fileURL && (
            <a
              href={existing.fileURL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-emerald-700 hover:underline font-medium shrink-0"
            >
              View
            </a>
          )}
        </div>
      )}

      <div className={`card p-6 sm:p-8 space-y-6 animate-fade-up delay-100 ${!canSubmit ? "opacity-60 pointer-events-none" : ""}`}>
        {/* Instructions */}
        <div className="p-4 bg-brand-50 rounded-xl border border-brand-100">
          <h3 className="text-sm font-semibold text-brand-800 mb-2">What to include in your final video:</h3>
          <ul className="text-xs text-brand-700 space-y-1">
            <li>• A summary of your key learnings across all 21 days</li>
            <li>• Demonstration of skills you've acquired</li>
            <li>• Your personal reflections and growth journey</li>
            <li>• Recommended length: 3–10 minutes</li>
          </ul>
        </div>

        {/* Upload */}
        {!file ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-brand-300 hover:bg-slate-50 rounded-2xl p-10 text-center cursor-pointer transition-all duration-200"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center">
                <FileVideo className="w-7 h-7 text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-slate-800">Upload your final video</p>
                <p className="text-sm text-slate-400 mt-1">MP4, MOV, or WebM · Max 500MB</p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-slate-900">
              <video src={preview} controls className="w-full max-h-72 object-contain" />
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-3 right-3 w-8 h-8 bg-slate-900/70 hover:bg-slate-900 text-white rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <FileVideo className="w-4 h-4 text-slate-400" />
              <span className="truncate font-medium">{file.name}</span>
              <span className="text-slate-400 shrink-0">
                ({(file.size / 1024 / 1024).toFixed(1)} MB)
              </span>
            </div>
          </div>
        )}

        {/* Progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Uploading final project...</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <div className="progress-bar-track">
              <div className="progress-bar-fill transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={() => navigate("/dashboard")} className="btn-secondary flex-1" disabled={uploading}>
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={!file || uploading} className="btn-primary flex-1">
            {uploading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Uploading {progress}%
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                {existing ? "Re-submit Final Project" : "Submit Final Project"}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
