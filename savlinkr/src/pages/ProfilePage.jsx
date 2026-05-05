import React, { useState } from 'react';
import { User, Mail, Shield, Calendar, Award, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useVideos } from '../contexts/VideoContext';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { videos } = useVideos();
  const [formData, setFormData] = useState({ name: user?.name || '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    const result = await updateProfile(formData);
    
    if (result.success) {
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } else {
      setMessage({ text: result.message || 'Failed to update profile.', type: 'error' });
    }
    
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">User Profile</h1>
        <p className="text-gray-500 mt-2">Manage your account settings and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-green-500 to-green-200 mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-md">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            
            <div className="mt-6 pt-6 border-t border-gray-50 flex justify-center gap-6">
               <div className="text-center">
                  <p className="text-xl font-bold text-gray-800">{videos?.length || 0}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-tighter mt-1 hover:text-green-600 transition-colors cursor-default">Links</p>
               </div>
               <div className="text-center">
                  <p className="text-xl font-bold text-gray-800">{videos ? new Set(videos.map(v => v.category)).size : 0}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-tighter mt-1 hover:text-green-600 transition-colors cursor-default">Categories</p>
               </div>
            </div>
          </div>
        </div>

        {/* Settings Form */}
        <div className="md:col-span-2 space-y-6">
          <form className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8" onSubmit={handleSave}>
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-green-600" /> General Information
            </h3>

            {message.text && (
              <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-semibold ${
                message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                {message.text}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  defaultValue={user?.email}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-50 flex justify-end">
               <button 
                  type="submit" 
                  disabled={loading || !formData.name.trim()}
                  className="bg-green-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-200 transition-all disabled:opacity-50 disabled:shadow-none flex items-center gap-2"
               >
                 {loading ? 'Saving...' : 'Save Changes'}
               </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
             <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-500" /> Security
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-800">Account Password</p>
                <p className="text-xs text-gray-500 mt-1">Change your password to keep your account secure.</p>
              </div>
              <button 
                type="button"
                className="text-sm font-bold text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl transition-all border border-red-100"
              >
                 Update Password
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
