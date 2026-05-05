import { useState, useCallback } from 'react';
import { collectionsAPI } from '../services/api';

export function useCollections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCollections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await collectionsAPI.getAll();
      setCollections(res.data.data ?? res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  const createCollection = useCallback(async (data) => {
    const res = await collectionsAPI.create(data);
    const created = res.data.data ?? res.data;
    setCollections(prev => [created, ...prev]);
    return created;
  }, []);

  const deleteCollection = useCallback(async (id) => {
    await collectionsAPI.delete(id);
    setCollections(prev => prev.filter(c => c.id !== id));
  }, []);

  return { collections, loading, fetchCollections, createCollection, deleteCollection };
}
