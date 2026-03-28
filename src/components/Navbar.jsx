import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { Bell, Search } from 'lucide-react';

export default function Navbar() {
  const { userProfile } = useAuth();
  const initials = userProfile?.name?.charAt(0).toUpperCase() || 'U';

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-20 px-4 md:px-8 bg-white/70 backdrop-blur-md border-b border-slate-100 flex items-center justify-between sticky top-0 z-50"
    >
      <div className="flex bg-slate-100/80 px-4 py-2 rounded-full items-center gap-2 w-64 border border-slate-200/50 focus-within:border-indigo-300 focus-within:bg-white transition-all">
        <Search className="w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          placeholder={userProfile?.isAdmin ? 'Search admin…' : 'Search lessons…'} 
          className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder:text-slate-400"
        />
      </div>

      <div className="flex items-center gap-5">
        <button className="relative p-2 text-slate-400 hover:text-indigo-600 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-5 border-l border-slate-200">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-slate-800">{userProfile?.name}</p>
            <p className="text-xs text-slate-500">{userProfile?.isAdmin ? 'Admin' : 'Mentee'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white cursor-pointer hover:scale-105 transition-transform">
            {initials}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
