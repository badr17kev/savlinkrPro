import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Sun, Moon } from 'lucide-react';
import Sidebar from '../components/sidebar/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const DashboardLayout = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 overflow-hidden font-modern transition-colors duration-300">
      {/* Sidebar - Fixed on the left */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 flex items-center justify-between px-8 z-10 transition-colors">
          <div className="flex items-center gap-4">
             <div className="flex items-center bg-gray-50 dark:bg-slate-800 rounded-xl px-3 py-1.5 border border-gray-100 dark:border-slate-700">
                <span className="text-[10px] font-bold text-gray-300 dark:text-slate-600 mr-2 tracking-widest uppercase">Search</span>
                <input type="text" placeholder="⌘K to search..." className="bg-transparent border-none outline-none text-xs font-medium text-gray-700 dark:text-gray-200 placeholder:text-gray-300 w-32" />
             </div>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Theme Toggle */}
             <button 
               onClick={toggleTheme}
               className="p-2 rounded-xl bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-green-500 transition-all border border-gray-100 dark:border-slate-700"
             >
               {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
             </button>

             <Link 
               to="/profile" 
               className="flex items-center gap-3 cursor-pointer group hover:bg-gray-50 dark:hover:bg-slate-800 p-1.5 rounded-xl transition-all"
             >
                <div className="text-right hidden sm:block">
                   <p className="text-xs font-bold text-gray-900 dark:text-gray-100 leading-none capitalize">{user?.name}</p>
                   <p className="text-[10px] text-green-500 font-medium">Pro Member</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold border border-gray-200 dark:border-slate-700 shadow-sm group-hover:border-green-500 transition-colors">
                   {user?.name?.charAt(0).toUpperCase()}
                </div>
             </Link>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-8 mesh-gradient relative">
           <AnimatePresence mode="wait">
             <motion.div
               key={location.pathname}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.3 }}
               className="h-full max-w-7xl mx-auto"
             >
               <Outlet />
             </motion.div>
           </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
