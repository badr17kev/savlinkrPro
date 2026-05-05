import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderPlus, Folder, MoreVertical, Edit3, Trash2, X, AlertTriangle, Search, FolderOpen } from 'lucide-react';
import { collectionsAPI } from '../services/api';
import EmptyState from '../components/EmptyState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const PALETTE = [
  'from-green-400 to-emerald-600',
  'from-blue-400 to-indigo-600',
  'from-purple-400 to-violet-600',
  'from-orange-400 to-rose-500',
  'from-pink-400 to-fuchsia-600',
  'from-teal-400 to-cyan-600',
  'from-yellow-400 to-orange-500',
  'from-red-400 to-pink-600',
];

const CollectionsPage = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [collectionToDelete, setCollectionToDelete] = useState(null);

  // Fetch collections
  const fetchCollections = async () => {
    setLoading(true);
    try {
      const result = await collectionsAPI.getAll();
      setCollections(result.data.data || result.data || []);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchCollections(); }, []);

  // Close menu on outside click
  useEffect(() => {
    const close = () => setOpenMenuId(null);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const openCreateModal = () => {
    setEditingCollection(null);
    setForm({ name: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (col) => {
    setEditingCollection(col);
    setForm({ name: col.name, description: col.description || '' });
    setShowModal(true);
    setOpenMenuId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editingCollection) {
        const res = await collectionsAPI.update(editingCollection.id, form);
        const updated = res.data.data || res.data;
        if (updated) {
          setCollections(prev => prev.map(c => c.id === editingCollection.id ? { ...c, ...updated } : c));
        }
      } else {
        const res = await collectionsAPI.create(form);
        const created = res.data.data || res.data;
        if (created) {
          setCollections(prev => [created, ...prev]);
        }
      }
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (col) => {
    setCollectionToDelete(col);
    setShowDeleteModal(true);
    setOpenMenuId(null);
  };

  const confirmDelete = async () => {
    if (!collectionToDelete) return;
    setSaving(true);
    try {
      await collectionsAPI.destroy(collectionToDelete.id);
      setCollections(prev => prev.filter(c => c.id !== collectionToDelete.id));
      setShowDeleteModal(false);
      setCollectionToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  // Assign deterministic gradient from palette based on collection id
  const getGradient = (id) => PALETTE[id % PALETTE.length];

  const filtered = collections.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Collections</h1>
          <p className="text-gray-500 mt-1">Organize your saved links into dedicated folders.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 text-white px-5 py-2.5 rounded-xl font-bold hover:from-green-700 hover:to-green-600 shadow-lg shadow-green-100 transition-all"
        >
          <FolderPlus className="w-5 h-5" />
          New Collection
        </button>
      </div>

      {/* Search */}
      {collections.length > 3 && (
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search collections..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-100 focus:border-green-400 transition-all"
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm animate-pulse">
              <div className="h-32 bg-gray-200" />
              <div className="p-5 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Collections Grid */}
      {!loading && (
        <>
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl p-20 text-center"
            >
              <EmptyState 
                  icon={FolderOpen} 
                  title="No collections yet" 
                  description={searchTerm ? 'No collections match your search.' : 'Create your first collection to start organizing your links!'} 
                  action={!searchTerm ? { label: '+ Create First Collection', onClick: openCreateModal } : null}
              />
            </motion.div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {filtered.map(col => (
                <motion.div
                  key={col.id}
                  variants={cardVariants}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer relative"
                  onClick={() => navigate(`/dashboard?collection=${col.id}`)}
                >
                  {/* Gradient header */}
                  <div className={`h-28 bg-gradient-to-br ${getGradient(col.id)} flex items-center justify-center relative`}>
                    <Folder className="w-12 h-12 text-white/80" />
                    {/* Menu trigger */}
                    <div className="absolute top-3 right-3" onMouseDown={e => e.stopPropagation()}>
                      <button
                        onClick={() => setOpenMenuId(openMenuId === col.id ? null : col.id)}
                        className="p-1.5 rounded-lg bg-white/20 text-white hover:bg-white/40 transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      <AnimatePresence>
                        {openMenuId === col.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: -5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: -5 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 top-9 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-30 w-36"
                          >
                            <button
                              onClick={() => openEditModal(col)}
                              className="flex items-center gap-2 w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              <Edit3 className="w-4 h-4" /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(col)}
                              className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="font-bold text-gray-800 truncate">{col.name}</h3>
                    {col.description && (
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{col.description}</p>
                    )}
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest mt-3">
                      {col.video_count ?? 0} {col.video_count === 1 ? 'link' : 'links'}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </>
      )}

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 relative"
              onClick={e => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingCollection ? 'Edit Collection' : 'New Collection'}
              </h2>

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Collection Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Graduation Project"
                    maxLength={100}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description <span className="text-gray-400 font-normal">(optional)</span></label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="What kind of links will you save here?"
                    maxLength={500}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition-all text-sm resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !form.name.trim()}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-green-600 to-green-500 text-white font-bold hover:from-green-700 hover:to-green-600 disabled:opacity-50 shadow-md shadow-green-200 transition-all"
                  >
                    {saving ? 'Saving...' : editingCollection ? 'Save Changes' : 'Create Collection'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <DeleteConfirmModal 
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCollectionToDelete(null);
        }}
        onConfirm={confirmDelete}
        title={collectionToDelete?.name || 'this collection'}
        loading={saving}
      />
    </div>
  );
};

export default CollectionsPage;
