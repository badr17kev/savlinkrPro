// src/contexts/VideoContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { videosAPI, collectionsAPI } from '../services/api';
import { useAuth } from './AuthContext';

const VideoContext = createContext();

export const useVideos = () => {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideos must be used within a VideoProvider');
  }
  return context;
};

export const VideoProvider = ({ children }) => {
  const [videos, setVideos] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchVideos();
      fetchCollections();
    }
  }, [isAuthenticated]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await videosAPI.getAll();
      setVideos(response.data.data || response.data || []);
    } catch (error) {
      console.error('Failed to fetch videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollections = async () => {
    try {
      const response = await collectionsAPI.getAll();
      setCollections(response.data.data || response.data || []);
    } catch (error) {
      console.error('Failed to fetch collections:', error);
    }
  };

  const addVideo = async (videoData) => {
    try {
      const response = await videosAPI.create(videoData);
      const newVideo = response.data.data || response.data;
      if (newVideo) {
        setVideos(prev => [newVideo].concat(prev));
      }
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const updateVideo = async (id, videoData) => {
    try {
      const response = await videosAPI.update(id, videoData);
      const updatedVideo = response.data.data || response.data;
      setVideos(prev => prev.map(v =>
        v.id === id ? { ...v, ...updatedVideo } : v
      ));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const deleteVideo = async (id) => {
    try {
      await videosAPI.delete(id);
      setVideos(prev => prev.filter(v => v.id !== id));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const toggleFavorite = async (id) => {
    try {
      const response = await videosAPI.toggleFavorite(id);
      const updatedVideo = response.data.data || response.data;
      setVideos(prev => prev.map(v =>
        v.id === id ? { ...v, favorite: updatedVideo.favorite } : v
      ));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const value = {
    videos,
    collections,
    loading,
    fetchVideos,
    addVideo,
    updateVideo,
    deleteVideo,
    toggleFavorite,
    loadVideos: fetchVideos
  };

  return (
    <VideoContext.Provider value={value}>
      {children}
    </VideoContext.Provider>
  );
};