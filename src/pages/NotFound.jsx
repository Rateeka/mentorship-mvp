import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      className="flex-1 flex flex-col items-center justify-center min-h-[70vh] text-center"
    >
      <h1 className="text-9xl font-extrabold text-slate-200 tracking-widest leading-none">404</h1>
      <div className="bg-indigo-600 px-3 py-1 text-sm rounded shadow-sm text-white font-semibold mt-[-30px] z-10 uppercase tracking-widest">
        Page Not Found
      </div>
      
      <p className="mt-8 text-slate-500 font-medium max-w-sm">
        Sorry, we couldn't find the page you're looking for. It might have been moved or removed.
      </p>
      
      <Link 
        to="/dashboard" 
        className="mt-8 flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm"
      >
        <Home className="w-4 h-4" /> Back to Dashboard
      </Link>
    </motion.div>
  );
}
