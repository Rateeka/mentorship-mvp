import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, BookOpen, Star, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { logoutUser } from '../services/authService';

export default function Sidebar() {
  const { userProfile } = useAuth();

  const navItems = userProfile?.isAdmin
    ? [{ name: 'Admin Panel', path: '/admin', icon: Shield }]
    : [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Lessons', path: '/lesson/1', icon: BookOpen },
        { name: 'Final Project', path: '/final-project', icon: Star },
      ];

  return (
    <motion.aside 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="h-full w-full bg-white border-r border-slate-100 flex flex-col justify-between py-8 px-6"
    >
      <div>
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-indigo-200 shadow-lg">
            <Star className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
            MentorPath
          </span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm relative ${
                  isActive 
                    ? 'text-indigo-700 bg-indigo-50/50' 
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div 
                      layoutId="active-navIndicator"
                      className="absolute inset-0 rounded-xl border border-indigo-100 bg-indigo-50/50"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <item.icon className="w-5 h-5 relative z-10" />
                  <span className="relative z-10">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <button
        onClick={logoutUser}
        className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
      >
        <LogOut className="w-5 h-5" />
        Log out
      </button>
    </motion.aside>
  );
}
