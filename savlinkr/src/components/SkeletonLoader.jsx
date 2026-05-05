import React from 'react';

export const SkeletonBox = ({ className = "" }) => {
  return (
    <div className={`animate-pulse bg-gray-100 dark:bg-slate-800 rounded-xl ${className}`}></div>
  );
};

export const SkeletonText = ({ className = "", lines = 1 }) => {
  return (
    <div className="space-y-2 w-full">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`animate-pulse bg-gray-100 dark:bg-slate-800 rounded ${className} ${i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'}`}></div>
      ))}
    </div>
  );
};

export const SkeletonCard = () => {
  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 h-32 flex items-center gap-4 transition-colors">
      <SkeletonBox className="w-40 h-24 rounded-2xl shrink-0" />
      <div className="flex-1 flex flex-col justify-center">
         <SkeletonText className="h-4 w-3/4 mb-3" />
         <div className="flex gap-2">
           <SkeletonBox className="h-4 w-12 rounded-md" />
           <SkeletonBox className="h-4 w-12 rounded-md" />
         </div>
      </div>
    </div>
  );
};
