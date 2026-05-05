import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="w-20 h-20 rounded-3xl bg-gray-50 dark:bg-slate-800 flex items-center justify-center mb-6 shadow-inner">
        <Icon className="w-10 h-10 text-gray-300 dark:text-slate-700" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-slate-500 max-w-sm mb-8 leading-relaxed">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest shadow-lg shadow-green-100 dark:shadow-none transition-all active:scale-95"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
