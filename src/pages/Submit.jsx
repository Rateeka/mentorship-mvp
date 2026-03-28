// src/pages/Submit.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Upload, X, FileVideo, Image as ImageIcon, CheckCircle2, AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useStorage } from "../hooks/useStorage";
import { firestoreHelpers, where, serverTimestamp } from "../hooks/useFirestore";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

const MAX_SIZE_MB = 100;

export default function Submit() {
  const { userProfile, refreshProfile } = useAuth();
  const { upload, progress, uploading } = useStorage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const dayParam = parseInt(searchParams.get("day")) || userProfile?.progressDay || 1;
  const currentDay = userProfile?.progressDay || 1;

  const [selectedDay, setSelectedDay] = useState(Math.min(dayParam, currentDay));
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isVideo, setIsVideo] = useState(false);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [checkingSubmission, setCheckingSubmission] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef();

  // Check if already submitted for selected day
  useEffect(() => {
    async function check() {
      setCheckingSubmission(true);
      try {
        const subs = await firestoreHelpers.getAll("submissions", [
          where("userId", "==", userProfile.id),
          where("dayNumber", "==", selectedDay),
        ]);
        setAlreadySubmitted(subs.length > 0);
      } catch {
        setAlreadySubmitted(false);
      } finally {
        setCheckingSubmission(false);
      }
    }
    if (userProfile) check();
  }, [userProfile, selectedDay]);

  const handleFile = (f) => {
    if (!f) return;
    const sizeMB = f.size / 1024 / 1024;
    if (sizeMB > MAX_SIZE_MB) {
      toast.error(`File too large. Max size is ${MAX_SIZE_MB}MB`);
      return;
    }
    const videoTypes = ["video/mp4", "video/quicktime", "video/webm", "video/x-msvideo"];
    const imageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!videoTypes.includes(f.type) && !imageTypes.includes(f.type)) {
      toast.error("Only video (MP4, MOV, WebM) and image (JPG, PNG, GIF, WebP) files are allowed");
      return;
    }
    setFile(f);
    setIsVideo(videoTypes.includes(f.type));
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) { toast.error("Please select a file first"); return; }
    if (alreadySubmitted) { toast.error("You've already submitted for this day"); return; }

    try {
      const path = `submissions/${userProfile.id}/day${selectedDay}/${Date.now()}_${file.name}`;
      const fileURL = await upload(file, path);

      // Save metadata to Firestore
      await firestoreHelpers.add("submissions", {
        userId: userProfile.id,
        dayNumber: selectedDay,
        fileURL,
        timestamp: serverTimestamp(),
        fileName: file.name,
        fileType: isVideo ? "video" : "image",
      });

      // Advance progressDay if submitting for current day
      if (selectedDay === currentDay) {
        const nextDay = Math.min(currentDay + 1, 22);
        await updateDoc(doc(db, "users", userProfile.id), { progressDay: nextDay });
        await refreshProfile();
      }

      toast.success(`Day ${selectedDay} submission uploaded! 🎉`);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please try again.");
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const unlockedDays = Array.from({ length: currentDay }, (_, i) => i + 1);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 animate-fade-up">
        <h1 className="page-title">Submit Homework</h1>
        <p className="text-slate-500 text-sm mt-1">
          Upload a photo or short video as proof of your daily practice
        </p>
      </div>

      <div className="card p-6 sm:p-8 space-y-6 animate-fade-up delay-100">
        {/* Day Selector */}
        <div>
          <label className="label">Select Day</label>
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(parseInt(e.target.value))}
            className="input-field"
          >
            {unlockedDays.map((d) => (
              <option key={d} value={d}>Day {d}</option>
            ))}
          </select>
        </div>

        {/* Already submitted notice */}
        {!checkingSubmission && alreadySubmitted && (
          <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800">Already submitted</p>
              <p className="text-xs text-amber-600 mt-0.5">
                You've already submitted for Day {selectedDay}. You can re-upload to replace your submission.
              </p>
            </div>
          </div>
        )}

        {/* Upload Area */}
        {!file ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
              dragOver
                ? "border-brand-400 bg-brand-50"
                : "border-slate-200 hover:border-brand-300 hover:bg-slate-50"
            }`}
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center">
                <Upload className="w-7 h-7 text-brand-500" />
              </div>
              <div>
                <p className="font-medium text-slate-800">
                  {dragOver ? "Drop your file here" : "Click or drag to upload"}
                </p>
                <p className="text-sm text-slate-400 mt-1">
                  Supports MP4, MOV, WebM, JPG, PNG, GIF, WebP · Max {MAX_SIZE_MB}MB
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><FileVideo className="w-3.5 h-3.5" /> Video</span>
                <span className="text-slate-200">|</span>
                <span className="flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Photo</span>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>
        ) : (
          <div className="space-y-3">
            {/* Preview */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-900">
              {isVideo ? (
                <video
                  src={preview}
                  controls
                  className="w-full max-h-72 object-contain"
                />
              ) : (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-h-72 object-contain"
                />
              )}
              <button
                onClick={clearFile}
                className="absolute top-3 right-3 w-8 h-8 bg-slate-900/70 hover:bg-slate-900 text-white rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              {isVideo
                ? <FileVideo className="w-4 h-4 text-slate-400" />
                : <ImageIcon className="w-4 h-4 text-slate-400" />
              }
              <span className="truncate font-medium">{file.name}</span>
              <span className="text-slate-400 shrink-0">
                ({(file.size / 1024 / 1024).toFixed(1)} MB)
              </span>
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Uploading...</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="btn-secondary flex-1"
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!file || uploading}
            className="btn-primary flex-1"
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Uploading {progress}%
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Submit Day {selectedDay}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
