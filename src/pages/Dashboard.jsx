import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getLessons, getUserSubmissions } from '../services/firestoreService';
import { Lock, Unlock, PlayCircle, FolderCheck } from 'lucide-react';
import SubmissionCard from '../components/dashboard/SubmissionCard';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  const { userProfile } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    getLessons().then(setLessons);
    if (userProfile?.id) {
      getUserSubmissions(userProfile.id).then(setSubmissions);
    }
  }, [userProfile?.id]);

  const totalDays = 21;
  const progressPct = Math.min(((userProfile.progressDay - 1) / totalDays) * 100, 100);

  return (
    <motion.div 
      initial="hidden" animate="show" variants={containerVariants}
      className="max-w-5xl mx-auto space-y-12"
    >
      {/* Welcome & Progress Tracker */}
      <motion.div variants={itemVariants} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Welcome back, {userProfile.name.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-500 mt-2">You are on Day {Math.min(userProfile.progressDay, 21)} of your 21-day journey.</p>
          </div>
          <div className="text-right">
            <span className="text-4xl font-extrabold text-indigo-600">{Math.round(progressPct)}%</span>
            <span className="text-slate-400 ml-1 font-medium">Completed</span>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full"
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Lesson Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-800 mb-6 px-1 flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-indigo-500" />
            Your Lessons
          </h2>
          <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {lessons.length === 0 ? (
              <p className="text-slate-500 col-span-2">No lessons found. Admin needs to create them.</p>
            ) : lessons.map((lesson) => {
              const isUnlocked = lesson.dayNumber <= userProfile.progressDay;
              const isCompleted = lesson.dayNumber < userProfile.progressDay;

              return (
                <motion.div key={lesson.id} variants={itemVariants} whileHover={isUnlocked ? { y: -4 } : {}}>
                  <Link 
                    to={isUnlocked ? `/lesson/${lesson.dayNumber}` : '#'}
                    className={`block h-full p-6 rounded-2xl border transition-all duration-300 ${
                      isUnlocked 
                        ? 'bg-white border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 hover:shadow-indigo-500/5' 
                        : 'bg-slate-50/50 border-slate-100 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                        isCompleted ? 'bg-green-100 text-green-700' :
                        isUnlocked ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-500'
                      }`}>
                        Day {lesson.dayNumber}
                      </span>
                      {isUnlocked ? <Unlock className="w-4 h-4 text-indigo-400" /> : <Lock className="w-4 h-4 text-slate-300" />}
                    </div>
                    
                    <h3 className={`font-semibold text-lg mb-2 ${isUnlocked ? 'text-slate-800' : 'text-slate-400'}`}>
                      {lesson.title}
                    </h3>
                    
                    {isUnlocked && (
                      <div className="flex items-center gap-2 mt-6 text-sm font-medium text-indigo-600">
                        <PlayCircle className="w-4 h-4" />
                        {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                      </div>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Submissions Sidebar */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-bold text-slate-800 mb-6 px-1 flex items-center gap-2">
            <FolderCheck className="w-5 h-5 text-indigo-500" />
            Your Submissions
          </h2>
          <div className="space-y-5 max-h-[800px] overflow-y-auto pr-2 scrollbar-hide">
            {submissions.length === 0 ? (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                <p className="text-slate-400 text-sm">No submissions yet. Complete your first lesson!</p>
              </div>
            ) : (
              submissions.map((sub) => (
                <SubmissionCard key={sub.id} submission={sub} />
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
