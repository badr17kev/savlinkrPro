import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Plus, FolderPlus, Smartphone, Link2, Trash2 } from 'lucide-react';

const ActivityPage = () => {
    // Mock activities for presentation
    const activities = [
        { id: 1, type: 'video_added', title: 'Added "Rick Astley - Never Gonna Give You Up"', time: '2 minutes ago', icon: Plus, color: 'bg-green-100 text-green-600' },
        { id: 2, type: 'collection_created', title: 'Created collection "Graduation Project"', time: '1 hour ago', icon: FolderPlus, color: 'bg-blue-100 text-blue-600' },
        { id: 3, type: 'device_login', title: 'New login from Chrome / Windows', time: '3 hours ago', icon: Smartphone, color: 'bg-purple-100 text-purple-600' },
        { id: 4, type: 'account_linked', title: 'Linked Google Account (user@gmail.com)', time: 'Yesterday', icon: Link2, color: 'bg-red-100 text-red-600' },
        { id: 5, type: 'video_deleted', title: 'Removed "Old tutorial video"', time: '2 days ago', icon: Trash2, color: 'bg-gray-100 text-gray-600' },
        { id: 6, type: 'profile_updated', title: 'Updated profile name and email', time: '3 days ago', icon: Plus, color: 'bg-orange-100 text-orange-600' },
    ];

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Activity Log</h1>
                <p className="text-gray-500 mt-2">Track your recent actions and account changes.</p>
            </div>

            <div className="relative">
                {/* Vertical Line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-100 hidden sm:block" />

                <div className="space-y-8">
                    {activities.map((activity, index) => (
                        <motion.div 
                            key={activity.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative flex items-start gap-6 group"
                        >
                            {/* Icon Circle */}
                            <div className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110 ${activity.color}`}>
                                <activity.icon className="w-6 h-6" />
                            </div>

                            {/* Content */}
                            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex-1 hover:shadow-md transition-all duration-300">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                    <h3 className="font-bold text-gray-800">{activity.title}</h3>
                                    <span className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                                        <Clock className="w-3.5 h-3.5" />
                                        {activity.time}
                                    </span>
                                </div>
                                <div className="mt-3 flex items-center gap-4">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                        Type: {activity.type.replace('_', ' ')}
                                    </span>
                                    <div className="h-1 w-1 rounded-full bg-gray-300" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-green-500">
                                        Status: Success
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="mt-12 text-center text-gray-400 text-sm italic py-10 border-t border-gray-50">
                Showing activity for the last 30 days
            </div>
        </div>
    );
};

export default ActivityPage;
