import { useAuth } from '../contexts/AuthContext';
import { useVideos } from '../contexts/VideoContext';
import { testAPI, videosAPI } from '../services/api';
import { SkeletonCard } from '../components/SkeletonLoader';
import CustomSelect from '../components/CustomSelect';
import VideoCard from '../components/VideoCard';
import EmptyState from '../components/EmptyState';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Eye, EyeOff, Video, User, Phone, LogOut, Play, Music, Instagram, Facebook, Twitter,
  Briefcase, Monitor, Coffee, Dumbbell, Gamepad2, Utensils, Car, Home, Star, Globe,
  BookOpen, Edit3, Trash2, Copy, Check, Archive, Folder, Tag, AlertTriangle, X,
  FileText, ChevronDown, Plus, LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaGoogle, FaInstagram, FaWhatsapp, FaTiktok, FaYoutube, FaLinkedin, FaFacebook,
  FaTwitter,
} from 'react-icons/fa';


// Security utilities
const SecurityUtils = {
  // Sanitize input to prevent XSS
  sanitizeInput: (input) => {
    if (typeof input !== 'string') return '';
    return input
      .replace(/[<>\"']/g, '') // Remove dangerous characters
      .trim()
      .slice(0, 500); // Limit length
  },

  // Validate URL with security checks
  validateUrl: (url) => {
    if (!url || typeof url !== 'string') return { valid: false, error: 'URL is required' };

    // Check for phone numbers (allow them)
    const phoneRegex = /^[\d\s\+\-\(\)]+$/;
    if (phoneRegex.test(url.trim())) {
      return { valid: true, type: 'phone' };
    }

    try {
      const urlObj = new URL(url);

      // Block dangerous protocols
      const allowedProtocols = ['http:', 'https:', 'tel:', 'mailto:'];
      if (!allowedProtocols.includes(urlObj.protocol)) {
        return { valid: false, error: 'Only HTTP, HTTPS, phone and email URLs are allowed' };
      }

      // Block suspicious domains/patterns
      const suspiciousPatterns = ['javascript:', 'data:', 'vbscript:', 'file:'];
      if (suspiciousPatterns.some(pattern => url.toLowerCase().includes(pattern))) {
        return { valid: false, error: 'URL contains suspicious content' };
      }

      return { valid: true, type: 'url' };
    } catch (error) {
      return { valid: false, error: 'Please enter a valid URL' };
    }
  },

  // Validate email
  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { valid: false, error: 'Please enter a valid email address' };
    }
    return { valid: true };
  },

  // Rate limiting (simple client-side)
  createRateLimiter: (maxAttempts, timeWindow) => {
    const attempts = new Map();

    return (key) => {
      const now = Date.now();
      const userAttempts = attempts.get(key) || [];

      // Clean old attempts
      const recentAttempts = userAttempts.filter(time => now - time < timeWindow);

      if (recentAttempts.length >= maxAttempts) {
        return { allowed: false, error: 'Too many attempts. Please wait before trying again.' };
      }

      recentAttempts.push(now);
      attempts.set(key, recentAttempts);
      return { allowed: true };
    };
  }
};

// Error boundary component
const ErrorBoundary = ({ children, onError }) => {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleError = (event) => {
      setError(event.error);
      setHasError(true);
      onError && onError(event.error);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, [onError]);

  if (hasError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">We're sorry, but something unexpected happened.</p>
          <button
            onClick={() => {
              setHasError(false);
              setError(null);
              window.location.reload();
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return children;
};

// Alert component for notifications
const Alert = ({ type = 'info', message, onClose, autoHide = true }) => {
  useEffect(() => {
    if (autoHide && onClose) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [autoHide, onClose]);

  const styles = {
    error: 'bg-red-100 border-red-400 text-red-700',
    success: 'bg-green-100 border-green-400 text-green-700',
    warning: 'bg-yellow-100 border-yellow-400 text-yellow-700',
    info: 'bg-blue-100 border-blue-400 text-blue-700'
  };

  return (
    <div className={`${styles[type]} px-4 py-3 rounded border mb-4 flex justify-between items-center`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="ml-4 font-bold">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

// Loading component
const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-4">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
  </div>
);

// Password strength component - should be defined outside of any other function
const PasswordStrengthIndicator = ({ password, onStrengthChange }) => {
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', feedback: [] };

    let score = 0;
    const feedback = [];

    if (pwd.length >= 8) score++; else feedback.push('At least 8 characters');
    if (/[A-Z]/.test(pwd)) score++; else feedback.push('One uppercase letter');
    if (/[a-z]/.test(pwd)) score++; else feedback.push('One lowercase letter');
    if (/\d/.test(pwd)) score++; else feedback.push('One number');
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) score++; else feedback.push('One special character');

    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['text-red-600', 'text-orange-600', 'text-yellow-600', 'text-blue-600', 'text-green-600'];
    const bgColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

    return {
      score,
      label: labels[score - 1] || 'Too short',
      color: colors[score - 1] || 'text-gray-400',
      bgColor: bgColors[score - 1] || 'bg-gray-300',
      feedback: feedback.slice(0, 3)
    };
  };

  const strength = getPasswordStrength(password);
  React.useEffect(() => {
    if (onStrengthChange) {
      onStrengthChange({ ...strength, isStrong: strength.score >= 4 });
    }
  }, [password, onStrengthChange]);
  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`h-2 flex-1 rounded transition-colors duration-300 ${strength.score >= level ? strength.bgColor : 'bg-gray-200'
              }`}
          />
        ))}
      </div>
      <div className={`text-sm font-medium ${strength.color}`}>
        Password strength: {strength.label}
      </div>
      {strength.feedback.length > 0 && strength.score < 4 && (
        <div className="text-xs text-gray-500 mt-1">
          Missing: {strength.feedback.join(', ')}
        </div>
      )}
    </div>
  );
};

// Constants
const CONSTANTS = {
  MAX_TITLE_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MAX_CUSTOM_FIELD_LENGTH: 50,
  DELETE_CONFIRMATION_TIMEOUT: 4000,
  COPY_FEEDBACK_TIMEOUT: 2000,
  MAX_LOGIN_ATTEMPTS: 5,
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
};

const SavLinkr = () => {
  // User and view states
  const { user, login, register, logout, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentView, setCurrentView] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const { loadVideos } = useVideos();




  // UI states
  const [copiedVideoId, setCopiedVideoId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Video and filter states
  const { videos, collections, loading: videosLoading, addVideo, updateVideo, deleteVideo: deleteVideoAPI, toggleFavorite: toggleFavoriteAPI } = useVideos();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showDescriptions, setShowDescriptions] = useState({});
  const [passwordStrength, setPasswordStrength] = useState({ isStrong: false, score: 0 });
  const [layout, setLayout] = useState('list'); // grid or list
  const [videoToDelete, setVideoToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const selectedCollectionId = searchParams.get('collection');

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '' });
  const [videoForm, setVideoForm] = useState({
    title: '',
    url: '',
    platform: 'youtube',
    category: 'education',
    customPlatform: '',
    customCategory: '',
    description: '',
    collection_id: ''
  });

  // Rate limiters
  const loginRateLimiter = useMemo(() =>
    SecurityUtils.createRateLimiter(CONSTANTS.MAX_LOGIN_ATTEMPTS, CONSTANTS.RATE_LIMIT_WINDOW),
    []
  );

  // Platform and category data (using Lucide icons)
  const platforms = [
    { value: 'youtube', label: 'YouTube', icon: FaYoutube, color: 'bg-red-500' },
    { value: 'tiktok', label: 'TikTok', icon: FaTiktok, color: 'bg-black text-white' },
    { value: 'instagram', label: 'Instagram', icon: FaInstagram, color: 'bg-pink-500 text-white' },
    { value: 'whatsapp', label: 'WhatsApp', icon: FaWhatsapp, color: 'bg-green-500 text-white' },
    { value: 'facebook', label: 'Facebook', icon: FaFacebook, color: 'bg-blue-600 text-white' },
    { value: 'google', label: 'Google', icon: FaGoogle, color: 'bg-red-500 text-white' },
    { value: 'twitter', label: 'Twitter', icon: FaTwitter, color: 'bg-blue-400 text-white' },
    { value: 'phone', label: 'Phone', icon: Phone, color: 'bg-emerald-500 text-white' },
    { value: 'linkedin', label: 'LinkedIn', icon: FaLinkedin, color: 'bg-blue-700 text-white' },
    { value: 'other', label: 'Other', icon: Globe, color: 'bg-gray-500 text-white' }
  ];

  const categories = [
    { value: 'education', label: 'Education', icon: BookOpen, color: 'bg-green-100 text-green-800' },
    { value: 'entertainment', label: 'Entertainment', icon: Star, color: 'bg-purple-100 text-purple-800' },
    { value: 'business', label: 'Business', icon: Briefcase, color: 'bg-blue-100 text-blue-800' },
    { value: 'technology', label: 'Technology', icon: Monitor, color: 'bg-gray-100 text-gray-800' },
    { value: 'lifestyle', label: 'Lifestyle', icon: Coffee, color: 'bg-pink-100 text-pink-800' },
    { value: 'sports', label: 'Sports', icon: Dumbbell, color: 'bg-orange-100 text-orange-800' },
    { value: 'gaming', label: 'Gaming', icon: Gamepad2, color: 'bg-indigo-100 text-indigo-800' },
    { value: 'cooking', label: 'Cooking', icon: Utensils, color: 'bg-yellow-100 text-yellow-800' },
    { value: 'travel', label: 'Travel', icon: Car, color: 'bg-teal-100 text-teal-800' },
    { value: 'diy', label: 'DIY', icon: Home, color: 'bg-amber-100 text-amber-800' },
    { value: 'other', label: 'Other', icon: Tag, color: 'bg-gray-100 text-gray-800' }
  ];

  // Error handling utilities
  const showError = useCallback((message) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  }, []);

  const showSuccess = useCallback((message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  }, []);

  const validateVideoForm = () => {
    const { title, url, platform, category, customPlatform, customCategory, description, collection_id } = videoForm;

    // if (!title.trim()) {
    //   throw new Error('Title is required');
    // }

    if (title && title.length > CONSTANTS.MAX_TITLE_LENGTH) {
      throw new Error(`Title must be less than ${CONSTANTS.MAX_TITLE_LENGTH} characters`);
    }

    if (!url.trim()) {
      throw new Error('URL is required');
    }

    const urlValidation = SecurityUtils.validateUrl(url);
    if (!urlValidation.valid) {
      throw new Error(urlValidation.error);
    }

    if (platform === 'other') {
      try {
        validateCustomInput(customPlatform, 'platform');
      } catch (error) {
        throw new Error(error.message);
      }
    }

    if (category === 'other') {
      try {
        validateCustomInput(customCategory, 'category');
      } catch (error) {
        throw new Error(error.message);
      }
    }

    if (description.length > CONSTANTS.MAX_DESCRIPTION_LENGTH) {
      throw new Error(`Description must be less than ${CONSTANTS.MAX_DESCRIPTION_LENGTH} characters`);
    }
  };
  // Secure form handlers
  // STEP 1: In your SavLinkr.jsx file, find this function and replace it entirely:

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Rate limiting check
      const rateLimitCheck = loginRateLimiter(loginForm.email);
      if (!rateLimitCheck.allowed) {
        showError(rateLimitCheck.error);
        setLoading(false);
        return;
      }

      // Validate email
      const emailValidation = SecurityUtils.validateEmail(loginForm.email);
      if (!emailValidation.valid) {
        showError(emailValidation.error);
        setLoading(false);
        return;
      }

      // Call the login function from AuthContext
      const result = await login(loginForm.email, loginForm.password);

      console.log('Login result:', result); // Debug log

      if (result.success) {
        // Login successful
        setCurrentView('dashboard');
        setLoginForm({ email: '', password: '' });
        showSuccess('Welcome back!');
      } else {
        // Login failed - show error message on same page
        if (result.needsVerification) {
          showError('Please verify your email before logging in. Check your inbox!');
        } else {
          // This will show "Email does not exist" message
          showError(result.message || 'Login failed. Please check your credentials.');
        }
      }

    } catch (error) {
      console.error('Login error:', error);
      // Handle unexpected errors
      showError(error.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate inputs
      const emailValidation = SecurityUtils.validateEmail(signupForm.email);
      if (!emailValidation.valid) {
        throw new Error(emailValidation.error);
      }

      if (signupForm.name.length < 2) {
        throw new Error('Name must be at least 2 characters long');
      }

      if (signupForm.password.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }
      if (!passwordStrength.isStrong) {
        throw new Error('Password is not strong enough. Please include uppercase, lowercase, number, and special character.');
      }

      const result = await register(signupForm.name, signupForm.email, signupForm.password);

      if (result.success) {
        setCurrentView('dashboard');
        setSignupForm({ name: '', email: '', password: '' });
        showSuccess('Account created successfully!');
      } else {
        throw new Error(result.message || 'Signup failed');
      }

    } catch (error) {
      showError(error.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUrl = async (url, videoId) => {
    try {
      if (!navigator.clipboard) {
        throw new Error('Clipboard not supported');
      }

      await navigator.clipboard.writeText(url);
      setCopiedVideoId(videoId);
      setTimeout(() => setCopiedVideoId(null), CONSTANTS.COPY_FEEDBACK_TIMEOUT);

    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();

      try {
        document.execCommand('copy');
        setCopiedVideoId(videoId);
        setTimeout(() => setCopiedVideoId(null), CONSTANTS.COPY_FEEDBACK_TIMEOUT);
      } catch (fallbackError) {
        showError('Failed to copy URL. Please copy manually.');
      } finally {
        document.body.removeChild(textArea);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setCurrentView('login');
      setError(null);
      setSuccess(null);
      showSuccess('Logged out successfully');
    } catch (error) {
      showError('Error during logout');
    }
  };

  const handleUrlBlur = async () => {
    const url = videoForm.url;
    if (!url || !url.startsWith('http')) return;
    
    // Don't overwrite if they already typed a title
    if (videoForm.title.trim()) return;

    try {
      setIsFetchingMetadata(true);
      const response = await videosAPI.fetchMetadata(url);
      if (response.data && response.data.title) {
        setVideoForm(prev => ({ ...prev, title: response.data.title }));
      }
    } catch (error) {
      console.error('Failed to fetch metadata', error);
    } finally {
      setIsFetchingMetadata(false);
    }
  };

  const handleAddVideo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      validateVideoForm();

      const sanitizedVideo = {
        title: SecurityUtils.sanitizeInput(videoForm.title),
        url: SecurityUtils.sanitizeInput(videoForm.url),
        platform: videoForm.platform === 'other'
          ? SecurityUtils.sanitizeInput(videoForm.customPlatform)
          : videoForm.platform,
        category: videoForm.category === 'other'
          ? SecurityUtils.sanitizeInput(videoForm.customCategory)
          : videoForm.category,
        description: SecurityUtils.sanitizeInput(videoForm.description)
      };

      if (videoForm.collection_id && videoForm.collection_id !== 'all') {
        sanitizedVideo.collection_id = videoForm.collection_id;
      } else {
        sanitizedVideo.collection_id = null;
      }

      const result = await addVideo(sanitizedVideo);

      if (result.success) {
        resetVideoForm();
        showSuccess('Content added successfully!');
      } else {
        throw new Error(result.message || 'Failed to add content');
      }

    } catch (error) {
      showError(error.message || 'Failed to add content');
    } finally {
      setLoading(false);
    }
  };

  const handleEditVideo = (video) => {
    try {
      setEditingVideo(video.id);
      setVideoForm({
        title: video.title,
        url: video.url,
        platform: video.platform,
        category: video.category,
        description: video.description || '',
        customPlatform: '',
        customCategory: '',
        collection_id: video.collection_id || ''
      });
      setShowAddForm(true);
    } catch (error) {
      showError('Failed to load video for editing');
    }
  };

  const handleUpdateVideo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      validateVideoForm();

      const updatedVideoData = {
        title: SecurityUtils.sanitizeInput(videoForm.title),
        url: SecurityUtils.sanitizeInput(videoForm.url),
        platform: videoForm.platform === 'other'
          ? SecurityUtils.sanitizeInput(videoForm.customPlatform)
          : videoForm.platform,
        category: videoForm.category === 'other'
          ? SecurityUtils.sanitizeInput(videoForm.customCategory)
          : videoForm.category,
        description: SecurityUtils.sanitizeInput(videoForm.description)
      };

      if (videoForm.collection_id && videoForm.collection_id !== 'all') {
        updatedVideoData.collection_id = videoForm.collection_id;
      } else {
        updatedVideoData.collection_id = null;
      }

      const result = await updateVideo(editingVideo, updatedVideoData);

      if (result.success) {
        resetVideoForm();
        setEditingVideo(null);
        showSuccess('Content updated successfully!');
      } else {
        throw new Error(result.message || 'Failed to update content');
      }

    } catch (error) {
      showError(error.message || 'Failed to update content');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = (video) => {
    setVideoToDelete(video);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!videoToDelete) return;
    
    try {
      setLoading(true);
      const result = await deleteVideoAPI(videoToDelete.id);
      if (result.success) {
        showSuccess('Content deleted successfully');
        setShowDeleteModal(false);
        setVideoToDelete(null);
      } else {
        throw new Error(result.message || 'Failed to delete content');
      }
    } catch (error) {
      showError(error.message || 'Failed to delete content');
    } finally {
      setLoading(false);
    }
  };

  const resetVideoForm = () => {
    setVideoForm({
      title: '',
      url: '',
      platform: 'youtube',
      category: 'education',
      customPlatform: '',
      customCategory: '',
      description: '',
      collection_id: ''
    });
    setShowAddForm(false);
  };

  const toggleFavorite = async (id) => {
    try {
      const result = await toggleFavoriteAPI(id);
      if (!result.success) {
        throw new Error(result.message || 'Failed to update favorite status');
      }
    } catch (error) {
      showError('Failed to update favorite status');
    }
  };

  const toggleDescription = (id) => {
    setShowDescriptions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Memoized filtered videos for performance
  const filteredVideos = useMemo(() => {
    try {
      // Check if videos exists and is an array
      if (!videos || !Array.isArray(videos)) {
        return [];
      }

      return videos.filter(video => {
        // Check if video object exists and has required properties
        if (!video || !video.title || !video.category || !video.platform) {
          return false;
        }

        const search = SecurityUtils.sanitizeInput(searchTerm).toLowerCase();
        const titleMatch = video.title.toLowerCase().includes(search);
        const categoryMatch = video.category.toLowerCase().includes(search);
        const platformMatch = selectedPlatform === 'all' || video.platform === selectedPlatform;
        const categoryFilterMatch = selectedCategory === 'all' || video.category === selectedCategory;
        const favoriteMatch = !showFavoritesOnly || video.favorite;
        const collectionMatch = !selectedCollectionId || String(video.collection_id) === String(selectedCollectionId);

        return (titleMatch || categoryMatch) && platformMatch && categoryFilterMatch && favoriteMatch && collectionMatch;
      });
    } catch (error) {
      console.log('Filter error:', error);
      return [];
    }
  }, [videos, searchTerm, selectedPlatform, selectedCategory, showFavoritesOnly, selectedCollectionId]);

  console.log('Videos data:', videos);
  console.log('Filtered videos:', filteredVideos);

  // Replace your existing getCategoryData function with this:
  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (string) => {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  // Helper function to validate custom input (single word, max 15 characters)
  const validateCustomInput = (input, fieldName) => {
    if (!input || !input.trim()) {
      throw new Error(`Custom ${fieldName} is required`);
    }

    const trimmedInput = input.trim();

    // Check if it contains spaces (multiple words)
    if (trimmedInput.includes(' ')) {
      throw new Error(`Custom ${fieldName} must be a single word (no spaces)`);
    }

    // Check length
    if (trimmedInput.length > 15) {
      throw new Error(`Custom ${fieldName} must be 15 characters or less`);
    }

    // Check if it contains only letters, numbers, and basic characters
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmedInput)) {
      throw new Error(`Custom ${fieldName} can only contain letters, numbers, hyphens, and underscores`);
    }

    return trimmedInput;
  };

  // Replace your getCategoryData function
  const getCategoryData = (value) => {
    const predefinedCategory = categories.find(c => c.value === value);

    if (predefinedCategory) {
      return predefinedCategory;
    }

    return {
      value: value,
      label: capitalizeFirstLetter(value),
      icon: Tag,
      color: 'bg-gray-100 text-gray-800'
    };
  };

  // Replace your getPlatformData function
  const getPlatformData = (value) => {
    const predefinedPlatform = platforms.find(p => p.value === value);

    if (predefinedPlatform) {
      return predefinedPlatform;
    }

    return {
      value: value,
      label: capitalizeFirstLetter(value),
      icon: Globe,
      color: 'bg-gray-500 text-white'
    };
  };

  const collectionOptions = useMemo(() => [
    { value: '', label: 'None' },
    ...(collections?.map(c => ({ value: c.id, label: c.name })) || [])
  ], [collections]);
  // Dashboard - logged in view
  return (
    <ErrorBoundary onError={(error) => console.error('Dashboard Error:', error)}>
      <div className="">
        {/* Main content */}
        <div className="py-4">

          {/* Global alerts */}
          {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
          {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}

          {/* Search and filters */}
          <div className="mb-8 flex flex-col md:flex-row items-center gap-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm transition-colors">
            <div className="relative flex-grow w-full md:w-auto">
               <input
                 type="text"
                 placeholder="Search links..."
                 className="w-full p-3 pl-10 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl text-xs font-medium text-gray-700 dark:text-gray-200 transition-all focus:ring-4 focus:ring-green-50 dark:focus:ring-green-900/20 focus:border-green-200 outline-none"
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
                 maxLength="100"
               />
               <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 dark:text-slate-600" />
            </div>

            <div className="flex items-center gap-2">
               {/* Layout Toggle */}
               <div className="flex items-center bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mr-2">
                 <button 
                   onClick={() => setLayout('list')}
                   className={`p-2 rounded-lg transition-all ${layout === 'list' ? 'bg-white dark:bg-slate-700 text-green-500 shadow-sm' : 'text-gray-400'}`}
                   title="List View"
                 >
                   <FileText className="w-4 h-4" />
                 </button>
                 <button 
                   onClick={() => setLayout('grid')}
                   className={`p-2 rounded-lg transition-all ${layout === 'grid' ? 'bg-white dark:bg-slate-700 text-green-500 shadow-sm' : 'text-gray-400'}`}
                   title="Grid View"
                 >
                   <LayoutDashboard className="w-4 h-4" />
                 </button>
               </div>

               <button 
                  onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                  className={`p-3 rounded-xl transition-all shadow-sm ${
                    showFavoritesOnly 
                    ? 'bg-yellow-400 text-white' 
                    : 'bg-white dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:text-yellow-500 border border-gray-100 dark:border-slate-700'
                  }`}
               >
                  <Star className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
               </button>

               <CustomSelect 
                 options={platforms}
                 value={selectedPlatform}
                 onChange={setSelectedPlatform}
                 placeholder="Platforms"
                 className="min-w-[140px]"
               />

               <CustomSelect 
                 options={categories}
                 value={selectedCategory}
                 onChange={setSelectedCategory}
                 placeholder="Categories"
                 className="min-w-[140px]"
               />

               <button 
                  onClick={() => {
                    setShowAddForm(true);
                    setEditingVideo(null);
                  }}
                  className="bg-green-500 text-white p-3 rounded-xl hover:bg-green-600 shadow-lg shadow-green-100 dark:shadow-none transition-all flex items-center gap-2"
               >
                  <Plus className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Add</span>
               </button>

               {new URLSearchParams(window.location.search).get('collection') && (
                 <button 
                   onClick={() => {
                     const params = new URLSearchParams(window.location.search);
                     params.delete('collection');
                     window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
                     window.location.reload();
                   }}
                   className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-slate-800 text-gray-500 hover:text-red-500 rounded-lg transition-all text-[10px] font-bold uppercase tracking-wider"
                 >
                   <X className="w-3 h-3" />
                   Clear Filter
                 </button>
               )}
            </div>
          </div>

          {/* Add/Edit form Modal */}
          {showAddForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 wavy-bg font-modern">
              {/* Click outside to close */}
              <div className="absolute inset-0 bg-transparent" onClick={() => { resetVideoForm(); setEditingVideo(null); }}></div>

              {/* Modal Card */}
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-lg relative z-10 p-8 sm:p-10 transform transition-all">
                {/* Header */}
                <div className="flex items-center justify-center mb-8">
                  <span className="text-[#2ecc71] text-[10px] mr-3">●</span>
                  <h3 className="text-2xl font-bold text-gray-800 tracking-tight">
                    {editingVideo ? 'Edit Link' : 'Add New Link'}
                  </h3>
                  <span className="text-[#2ecc71] text-[10px] ml-3">●</span>
                </div>

                {/* Form Body */}
                <form
                  onSubmit={editingVideo ? handleUpdateVideo : handleAddVideo}
                  className="space-y-6 relative"
                >
                  {/* URL Input */}
                  <div className="relative group">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">URL / Link</label>
                    <div className="flex items-center border-b-2 border-gray-200 focus-within:border-[#2ecc71] transition-colors">
                      <input
                        type="text"
                        placeholder="https://example.com"
                        className="w-full py-2 bg-transparent focus:outline-none text-gray-800 font-medium"
                        value={videoForm.url}
                        onChange={e => {
                          const url = e.target.value;
                          const lowerUrl = url.toLowerCase();
                          let detected = videoForm.platform;
                          let thumb = videoForm.thumbnail || '';

                          if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
                            detected = 'youtube';
                            // Extract YouTube ID
                            const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
                            const match = url.match(regExp);
                            if (match && match[2].length === 11) {
                              thumb = `https://img.youtube.com/vi/${match[2]}/maxresdefault.jpg`;
                            }
                          }
                          else if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) detected = 'twitter';
                          else if (lowerUrl.includes('github.com')) detected = 'github';
                          else if (lowerUrl.includes('facebook.com') || lowerUrl.includes('fb.watch')) detected = 'facebook';
                          else if (lowerUrl.includes('instagram.com')) detected = 'instagram';
                          else if (lowerUrl.includes('linkedin.com')) detected = 'linkedin';
                          else if (lowerUrl.includes('tiktok.com')) detected = 'tiktok';
                          else if (url.length > 5) detected = 'other'; // If none match, default to other

                          // Note: If no custom thumbnail is detected from the string, the backend will auto-fetch OG:image via file_get_contents inside VideoController@store.
                          
                          setVideoForm({ ...videoForm, url, platform: detected, thumbnail: thumb });
                        }}
                        onBlur={handleUrlBlur}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Title Input */}
                  <div className="relative">
                    <div className="flex justify-between items-end mb-1">
                      <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest block">Title</label>
                      {isFetchingMetadata && <span className="text-xs text-[#2ecc71] animate-pulse font-bold flex items-center"><div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#2ecc71] mr-1"></div> Fetching title...</span>}
                    </div>
                    <input
                      type="text"
                      placeholder="What is this link about?"
                      className="w-full py-2 bg-transparent focus:outline-none text-gray-800 font-medium border-b-2 border-gray-200 focus:border-[#2ecc71] transition-colors"
                      value={videoForm.title}
                      onChange={e => setVideoForm({ ...videoForm, title: e.target.value })}
                      maxLength={CONSTANTS.MAX_TITLE_LENGTH}
                      disabled={loading}
                    />
                  </div>

                  {/* Description Input */}
                  <div className="relative">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">Description</label>
                    <input
                      type="text"
                      placeholder="Optional notes or context..."
                      className="w-full py-2 bg-transparent focus:outline-none text-gray-800 font-medium border-b-2 border-gray-200 focus:border-[#2ecc71] transition-colors"
                      value={videoForm.description}
                      onChange={e => setVideoForm({ ...videoForm, description: e.target.value })}
                      maxLength={CONSTANTS.MAX_DESCRIPTION_LENGTH}
                      disabled={loading}
                    />
                  </div>

                  {/* Collection Field */}
                  <div className="relative">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">Add to Collection</label>
                    <CustomSelect 
                      value={videoForm.collection_id} 
                      onChange={(val) => setVideoForm({ ...videoForm, collection_id: val })} 
                      options={collectionOptions} 
                      placeholder="Select Collection" 
                      className={loading ? 'opacity-50 pointer-events-none' : ''}
                    />
                  </div>

                  {/* Platform & Category Fields */}
                  <div className="flex gap-4">
                    <div className="flex-1 relative">
                      <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">Platform</label>
                      <CustomSelect 
                        value={videoForm.platform} 
                        onChange={(val) => setVideoForm({ ...videoForm, platform: val })} 
                        options={platforms} 
                        placeholder="Select Platform" 
                        className={loading ? 'opacity-50 pointer-events-none' : ''}
                      />
                    </div>

                    <div className="flex-1 relative">
                      <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">Category</label>
                      <CustomSelect 
                        value={videoForm.category} 
                        onChange={(val) => setVideoForm({ ...videoForm, category: val })} 
                        options={categories} 
                        placeholder="Select Category" 
                        className={loading ? 'opacity-50 pointer-events-none' : ''}
                      />
                    </div>
                  </div>

                  {/* Custom fields - render only if needed */}
                  {(videoForm.platform === 'other' || videoForm.category === 'other') && (
                    <div className="flex gap-4">
                      {videoForm.platform === 'other' && (
                        <div className="flex-1 relative">
                          <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">Custom Platform</label>
                          <input
                            type="text"
                            placeholder="Max 15 chars"
                            className="w-full py-2 bg-transparent focus:outline-none text-gray-800 font-medium border-b-2 border-gray-200 focus:border-[#2ecc71] transition-colors"
                            value={videoForm.customPlatform}
                            onChange={e => setVideoForm({ ...videoForm, customPlatform: e.target.value })}
                            required
                            maxLength="15"
                            disabled={loading}
                          />
                        </div>
                      )}
                      {videoForm.category === 'other' && (
                        <div className="flex-1 relative">
                          <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1 block">Custom Category</label>
                          <input
                            type="text"
                            placeholder="Max 15 chars"
                            className="w-full py-2 bg-transparent focus:outline-none text-gray-800 font-medium border-b-2 border-gray-200 focus:border-[#2ecc71] transition-colors"
                            value={videoForm.customCategory}
                            onChange={e => setVideoForm({ ...videoForm, customCategory: e.target.value })}
                            required
                            maxLength="15"
                            disabled={loading}
                          />
                        </div>
                      )}
                    </div>
                  )}


                  {/* Action Buttons */}
                  <div className="pt-6 flex flex-col items-center space-y-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-[#27ae60] to-[#2ecc71] hover:from-[#219653] hover:to-[#27ae60] text-white py-3.5 px-6 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:transform-none flex justify-center items-center"
                    >
                      {loading ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      ) : null}
                      {editingVideo ? 'Update Link' : 'Save Link'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        resetVideoForm();
                        setEditingVideo(null);
                      }}
                      disabled={loading}
                      className="text-gray-400 hover:text-gray-600 text-sm font-medium underline transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {/* Video list section */}
          <AnimatePresence mode="popLayout">
            {(loading || videosLoading) && !showAddForm ? (
              <motion.div 
                key="skeleton-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`grid gap-6 ${layout === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 xl:grid-cols-2'}`}
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </motion.div>
            ) : filteredVideos.length === 0 ? (
              <motion.div 
                key="empty-state"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="py-20 bg-white/50 dark:bg-slate-900/50 rounded-[3rem] border border-dashed border-gray-200 dark:border-slate-800"
              >
                <EmptyState 
                  title={searchTerm || selectedPlatform !== 'all' || selectedCategory !== 'all' || showFavoritesOnly ? "No results found" : "Your gallery is empty"}
                  description="Save your first video link to see it here."
                />
              </motion.div>
            ) : (
              <motion.div 
                layout
                className={`grid gap-6 ${layout === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 xl:grid-cols-2'}`}
              >
                {filteredVideos.map(video => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    isDeleting={false}
                    onToggleFavorite={toggleFavorite}
                    onCopy={(url) => handleCopyUrl(url, video.id)}
                    onEdit={handleEditVideo}
                    onDelete={() => handleDeleteVideo(video)}
                    layout={layout}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <DeleteConfirmModal 
            isOpen={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
              setVideoToDelete(null);
            }}
            onConfirm={confirmDelete}
            title={videoToDelete?.title || 'this item'}
            loading={loading}
          />
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default SavLinkr;