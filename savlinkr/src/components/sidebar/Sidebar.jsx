import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  FolderOpen, 
  BarChart3, 
  LogOut,
  Link2,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  History,
  Zap,
  HardDrive
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const { logout, user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Collections', icon: FolderOpen, path: '/collections' },
    { name: 'Activity Log', icon: History, path: '/activity' },
    { name: 'Analytics', icon: BarChart3, path: '/stats' },
    { name: 'Linked Accounts', icon: Link2, path: '/accounts' },
    { name: 'Devices', icon: Smartphone, path: '/devices' },
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      transition={{ duration: 0.3, type: "spring", bounce: 0 }}
      className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 shadow-sm relative z-20 whitespace-nowrap overflow-hidden transition-colors"
    >
      {/* Collapse Toggle */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-8 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-full p-1 text-gray-400 hover:text-green-600 shadow-sm hover:shadow-md transition-all z-30"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Logo Section */}
      <div className="p-8 flex items-center gap-3 overflow-hidden">
        <div className="min-w-[32px] h-8 bg-green-500 rounded-lg flex items-center justify-center text-white shadow-sm">
           <Zap className="w-5 h-5 fill-white" />
        </div>
        <AnimatePresence>
          {!isCollapsed && (
            <motion.span 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight"
            >
              SavLinkr
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 px-6 space-y-1 mt-2 overflow-hidden overflow-y-auto no-scrollbar">
        {!isCollapsed && (
          <p className="text-[11px] font-semibold text-gray-400 dark:text-slate-600 uppercase tracking-wider mb-4 px-2">Menu</p>
        )}
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            title={isCollapsed ? item.name : ""}
            className={({ isActive }) => `
              group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 font-medium my-0.5 text-[14px]
              ${isActive 
                ? 'text-green-600 bg-green-50/50 dark:bg-green-500/10' 
                : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-800'}
              ${isCollapsed ? 'justify-center' : 'justify-start'}
            `}
          >
            <item.icon className="min-w-[18px] w-[18px] h-[18px]" />
            <AnimatePresence>
              {!isCollapsed && (
                 <motion.span
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                 >
                   {item.name}
                 </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Storage Indicator */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-8 mb-6"
          >
            <div className="flex justify-between items-center mb-1 px-1">
              <span className="text-[9px] font-bold text-gray-300 dark:text-slate-700 uppercase tracking-widest">Storage</span>
              <span className="text-[9px] font-bold text-gray-400 dark:text-slate-500">12%</span>
            </div>
            <div className="w-full h-1 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="w-[12%] h-full bg-green-500/50 rounded-full" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Section */}
      <div className="p-6 border-t border-gray-50 dark:border-slate-800">
        <NavLink 
          to="/profile"
          className={({ isActive }) => `
            flex items-center gap-3 p-2 rounded-xl transition-all duration-300 mb-2
            ${isActive ? 'bg-gray-50 dark:bg-slate-800' : 'hover:bg-gray-50 dark:hover:bg-slate-800'}
            ${isCollapsed ? 'justify-center' : 'justify-start'}
          `}
        >
          <div className="min-w-[36px] h-9 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-slate-300 font-bold border border-gray-200 dark:border-slate-700">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden"
              >
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{user?.name}</p>
                <p className="text-[11px] text-gray-400 dark:text-slate-500 truncate">{user?.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </NavLink>

        <button
          onClick={logout}
          className={`flex items-center gap-3 p-2 w-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all duration-300 ${isCollapsed ? 'justify-center' : 'justify-start'}`}
        >
          <LogOut size={18} />
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm font-medium"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
