import React, { useState, useEffect } from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { getLessonByDay, submitAssignment } from '../services/firestoreService';
import UploadZone from '../components/UploadZone';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';

export default function Lesson() {
  const { day } = useParams();
  const { userProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchLesson() {
      const data = await getLessonByDay(day);
      setLesson(data);
      setLoading(false);
    }
    fetchLesson();
  }, [day]);

  if (loading) return <div className="animate-pulse p-8">Loading lesson...</div>;
  if (!lesson) return <div className="p-8 text-center mt-10 text-slate-500">Lesson not found for Day {day}.</div>;

  const dayNumber = parseInt(day);
  if (dayNumber > userProfile.progressDay) return <Navigate to="/dashboard" />;

  const isCompleted = dayNumber < userProfile.progressDay;

  const handleUploadComplete = async (fileURL) => {
    setSaving(true);
    try {
      await submitAssignment(userProfile.id, dayNumber, fileURL);
      await refreshProfile(); // Refresh AuthContext so global progressDay updates
      toast.success('Assignment submitted successfully! Next lesson unlocked. 🎉');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to save submission.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 md:p-12 border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <span className="bg-indigo-50 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-sm tracking-wide uppercase">
            Day {day}
          </span>
          {isCompleted && (
            <span className="flex items-center gap-1.5 text-green-700 bg-green-50 px-3 py-1.5 rounded-full text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Completed
            </span>
          )}
        </div>
        
        <h1 className="text-4xl font-extrabold text-slate-900 mb-8">{lesson?.title}</h1>
        <div className="prose prose-slate prose-lg max-w-none text-slate-600 whitespace-pre-wrap">
          {lesson?.content}
        </div>
      </div>

      {!isCompleted && (
        <div className="bg-white rounded-3xl shadow-sm p-8 md:p-10 border border-indigo-100 bg-gradient-to-br from-white to-indigo-50/30">
          <h3 className="text-2xl font-bold mb-2 text-slate-800">Submit Assignment</h3>
          <p className="text-slate-500 mb-6 font-medium">Upload proof to unlock Day {dayNumber + 1}.</p>
          {saving && (
            <p className="text-sm font-medium text-indigo-600 mb-3">Saving submission…</p>
          )}
          <UploadZone 
            destinationPath={`submissions/${userProfile.id}/day${day}`} 
            onComplete={handleUploadComplete}
            disabled={saving}
          />
        </div>
      )}
    </motion.div>
  );
}
