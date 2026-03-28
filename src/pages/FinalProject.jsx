import React, { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { submitFinalProject, getFinalSubmissions } from '../services/firestoreService';
import UploadZone from '../components/UploadZone';
import toast from 'react-hot-toast';
import { Award, AlertCircle, CheckCircle, Download } from 'lucide-react';
import { generateCertificate } from '../utils/certificate';

export default function FinalProject() {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingSubmission, setExistingSubmission] = useState(null);

  const isEligible = userProfile.progressDay > 21;

  useEffect(() => {
    async function checkExisting() {
       const subs = await getFinalSubmissions();
       const mine = subs.find(s => s.userId === userProfile.id);
       if (mine) setExistingSubmission(mine);
    }
    checkExisting();
  }, [userProfile.id]);

  const handleFinalUpload = useCallback(async (fileURL) => {
    setIsSubmitting(true);
    try {
      await submitFinalProject(userProfile.id, userProfile.name, fileURL);
      toast.success('Final project submitted successfully!');
      setIsSubmitting(false);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error) {
      toast.error('Failed to submit. Please try again.');
      setIsSubmitting(false);
    }
  }, [userProfile, navigate]);

  if (!isEligible) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-red-100 shadow-sm max-w-2xl mx-auto mt-10">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Not Yet Eligible</h2>
        <p className="text-slate-500 text-center">
          You must complete all 21 daily lessons before submitting your final project for certification.
        </p>
      </div>
    );
  }

  if (existingSubmission) {
    return (
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto mt-10">
         <div className="bg-white rounded-3xl p-10 border border-green-100 shadow-sm text-center">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Project Under Review</h2>
            <p className="text-slate-500 max-w-md mx-auto">
               You have successfully submitted your final project. Our mentors are currently reviewing it. 
               Once approved, you will be able to download your certificate!
            </p>
            {existingSubmission.certifiedStatus && (
               <div className="mt-8 p-6 bg-green-50 rounded-2xl border border-green-200">
                  <h3 className="text-green-800 font-bold text-xl mb-2">🎉 APPROVED!</h3>
                  <p className="text-green-700 mb-4">Congratulations! You are officially certified.</p>
                  <button 
                    onClick={() => generateCertificate(userProfile.name)}
                    className="flex items-center gap-2 mx-auto px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition"
                  >
                    <Download className="w-5 h-5" /> Download Certificate
                  </button>
               </div>
            )}
         </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Final Certification Project</h1>
            <p className="text-slate-500 mt-1">Upload your compiled video to receive your certificate.</p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100/60">
          <h3 className="font-semibold text-slate-800 mb-3">Submission Guidelines:</h3>
          <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
            <li>Ensure the video clearly demonstrates your 21-day learnings.</li>
            <li>Video length should not exceed 10 minutes.</li>
            <li>Formats allowed: MP4, MOV, WebM. Max size: 100MB.</li>
          </ul>
        </div>

        <UploadZone 
           destinationPath={`finalProjects/${userProfile.id}`} 
           onComplete={handleFinalUpload} 
           disabled={isSubmitting}
           accept="video/*"
        />
      </div>
    </motion.div>
  );
}
