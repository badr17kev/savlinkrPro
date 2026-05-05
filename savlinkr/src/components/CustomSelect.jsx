import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

const CustomSelect = ({ value, onChange, options, placeholder = "Select an option", className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Find the selected option's label
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full p-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-green-400 dark:hover:border-green-500 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-green-100 dark:focus:ring-green-900/20 focus:border-green-500 transition-all duration-200"
      >
        <div className="flex items-center gap-2 overflow-hidden">
          {selectedOption?.icon && (
             <selectedOption.icon className="w-4 h-4 text-gray-400 dark:text-slate-500 flex-shrink-0" />
          )}
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-gray-400 dark:text-slate-500 ml-2" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full min-w-[200px] mt-2 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden left-0"
          >
            <div className="max-h-60 overflow-y-auto custom-scrollbar p-1.5">
              {/* "All" Option or Default Placeholder */}
              <button
                type="button"
                onClick={() => {
                  onChange('all');
                  setIsOpen(false);
                }}
                className={`flex items-center w-full px-4 py-2.5 text-sm rounded-xl transition-all ${
                  value === 'all' 
                    ? 'bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400 font-bold' 
                    : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <div className="w-5 mr-1 flex justify-center shrink-0">
                   {value === 'all' && <Check className="w-4 h-4" />}
                </div>
                {placeholder}
              </button>

              <div className="h-px bg-gray-100 dark:bg-slate-800 my-1.5 mx-2"></div>

              {/* Mapped Options */}
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`flex items-center w-full px-4 py-2.5 text-sm rounded-xl transition-all ${
                    value === opt.value 
                      ? 'bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400 font-bold' 
                      : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                   <div className="w-5 mr-1 flex justify-center shrink-0">
                     {value === opt.value ? (
                        <Check className="w-4 h-4" />
                     ) : opt.icon ? (
                        <opt.icon className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                     ) : null}
                   </div>
                   <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomSelect;
