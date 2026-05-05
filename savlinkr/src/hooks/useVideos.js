import { useState, useCallback } from 'react';
import { videosAPI } from '../services/api';

export function useVideos(initialVideos = []) {
  const [videos, setVideos] = useState(initialVideos);
  const [loading, setLoading] = useState(false);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await videosAPI.getAll();
      setVideos(res.data.data ?? res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  const addVideo = useCallback(async (data) => {
    const res = await videosAPI.create(data);
    const newVideo = res.data.data ?? res.data;
    setVideos(prev => [newVideo, ...prev]);
    return newVideo;
  }, []);

  const updateVideo = useCallback(async (id, data) => {
    const res = await videosAPI.update(id, data);
    const updated = res.data.data ?? res.data;
    setVideos(prev => prev.map(v => v.id === id ? updated : v));
    return updated;
  }, []);

  const deleteVideo = useCallback(async (id) => {
    await videosAPI.delete(id);
    setVideos(prev => prev.filter(v => v.id !== id));
  }, []);

  const toggleFavorite = useCallback(async (id) => {
    const res = await videosAPI.toggleFavorite(id);
    const updated = res.data.data ?? res.data;
    setVideos(prev => prev.map(v => v.id === id ? updated : v));
  }, []);

  return { videos, loading, fetchVideos, addVideo, updateVideo, deleteVideo, toggleFavorite };
}
