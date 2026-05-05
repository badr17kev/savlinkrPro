import React from 'react';
import { Star, Copy, Edit2, Trash2, ExternalLink, Play, Folder, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

const PLATFORM_COLORS = {
  youtube: 'text-red-600 bg-red-50',
  tiktok: 'text-gray-900 bg-gray-100',
  instagram: 'text-pink-600 bg-pink-50',
  facebook: 'text-blue-600 bg-blue-50',
  twitter: 'text-sky-600 bg-sky-50',
  linkedin: 'text-blue-700 bg-blue-50',
  other: 'text-gray-600 bg-gray-50',
};

export default function VideoCard({ video, onToggleFavorite, onEdit, onDelete, onCopy, layout = 'list' }) {
  const isFavorite = video.favorite == 1 || video.favorite === true;
  const isGrid = layout === 'grid';

  const handlePlay = (e) => {
    e.stopPropagation();
    window.open(video.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      onClick={handlePlay}
      className={`
        bg-white dark:bg-slate-900 rounded-[2rem] border border-gray-100 dark:border-slate-800 
        overflow-hidden transition-all duration-500 group cursor-pointer shadow-sm
        ${isGrid ? 'flex flex-col' : 'flex items-center p-3 gap-5'}
      `}
    >
      {/* Thumbnail Area */}
      <div className={`
        relative bg-gray-50 dark:bg-slate-800 overflow-hidden shrink-0
        ${isGrid ? 'aspect-video w-full' : 'w-40 h-24 rounded-2xl'}
      `}>
        {video.thumbnail ? (
          <img 
            src={video.thumbnail} 
            alt={video.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-slate-600">
            <Play size={isGrid ? 40 : 24} />
          </div>
        )}
        
        {/* Play Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <div className={`
             bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-xl transform transition-transform
             ${isGrid ? 'w-12 h-12 translate-y-4 group-hover:translate-y-0' : 'w-10 h-10'}
           `}>
              <Play className="w-5 h-5 text-green-600 fill-green-600 ml-1" />
           </div>
        </div>

        {/* Favorite Button (Overlay on grid, inline elsewhere if needed, but keeping it on thumbnail for consistency) */}
        <button 
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(video.id); }} 
          className={`
            absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md shadow-lg transition-all
            ${isFavorite ? 'bg-yellow-400 text-white' : 'bg-white/80 dark:bg-slate-900/80 text-gray-400 hover:text-yellow-500'}
          `}
        >
          <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content Area */}
      <div className={`flex-1 min-w-0 ${isGrid ? 'p-5' : 'pr-2'}`}>
        <div className="flex items-start justify-between gap-4 mb-1">
          <h3 className={`
            font-bold text-gray-900 dark:text-gray-100 leading-snug transition-colors group-hover:text-green-500
            ${isGrid ? 'text-sm mb-3 line-clamp-2 min-h-[2.5rem]' : 'text-sm line-clamp-1'}
          `}>
            {video.title}
          </h3>
          {!isGrid && <div className="w-4" />} {/* Spacer for favorite button which is on thumbnail */}
        </div>

        <div className={`flex items-center flex-wrap gap-2 ${isGrid ? 'mb-4' : 'mb-3'}`}>
          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border dark:border-slate-700 uppercase tracking-widest ${PLATFORM_COLORS[video.platform] || PLATFORM_COLORS.other}`}>
            {video.platform}
          </span>
          <span className="flex items-center gap-1 text-[9px] font-bold text-green-500 bg-green-50/50 dark:bg-green-900/10 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
            <Tag className="w-3 h-3" /> {video.category}
          </span>
          {video.collection && !isGrid && (
            <span className="flex items-center gap-1 text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase">
              <Folder className="w-3 h-3" /> {video.collection.name}
            </span>
          )}
        </div>

        <div className={`flex items-center justify-between ${isGrid ? 'pt-4 border-t border-gray-50 dark:border-slate-800/50' : ''}`}>
           <span className="text-[10px] font-black text-gray-300 dark:text-slate-600 uppercase tracking-widest group-hover:text-green-500 transition-colors">
             Watch Now
           </span>
           
           <div className={`
             flex items-center gap-0.5 transition-all
             ${isGrid ? 'opacity-0 group-hover:opacity-100' : 'opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0'}
           `}>
            <button
              onClick={(e) => { e.stopPropagation(); onCopy(video.url); }}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(video); }}
              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(video.id); }}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
