// src/contexts/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use 'auth_token' to match what api.js saves
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await authAPI.getUser();
      // api.js returns { success, data: { success, user } }
      if (response.success && response.data && response.data.user) {
        setUser(response.data.user);
      } else {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        setUser(null);
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
      }
      setUser(null);
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      console.log('Attempting login for:', email);
      const response = await authAPI.login(email, password);

      console.log('Login response:', response);

      if (response.success) {
        // api.js already saves 'auth_token' to localStorage on success
        // response.data contains the full backend response
        const userData = response.data?.user;
        const needsVerification = response.data?.needs_verification;

        if (needsVerification) {
          return {
            success: false,
            message: response.data?.message || 'Please verify your email first.',
            needsVerification: true
          };
        }

        if (userData) {
          setUser(userData);
          return { success: true };
        } else {
          await fetchUser();
          return { success: true };
        }
      } else {
        return {
          success: false,
          message: response.message || 'Login failed',
          needsVerification: response.needsVerification
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Login failed',
        needsVerification: error.response?.data?.needs_verification
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      console.log('Attempting registration for:', { name, email });
      const response = await authAPI.register(name, email, password);

      console.log('Register response:', response);

      if (response.success) {
        // response.data contains the backend response body
        const needsVerification = response.data?.needs_verification;

        if (needsVerification) {
          return {
            success: true,
            message: response.data?.message,
            needsVerification: true
          };
        }

        // If no email verification needed, api.js already saved the token
        const userData = response.data?.user;
        if (userData) {
          setUser(userData);
        } else {
          await fetchUser();
        }

        return { success: true };
      } else {
        return {
          success: false,
          message: response.message || 'Registration failed',
          errors: response.errors
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Registration failed',
        errors: error.response?.data?.errors
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }

    // api.js already removes auth_token on logout, but clear user too
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateProfile = async (data) => {
    try {
      const response = await authAPI.updateProfile(data);
      if (response.success && response.data.user) {
        setUser(response.data.user);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        return { success: true };
      }
      return { success: false, message: response.message };
    } catch (error) {
      return { success: false, message: 'Update failed' };
    }
  };

  const updatePassword = async (data) => {
    try {
      const response = await authAPI.updatePassword(data);
      return response;
    } catch (error) {
      return { success: false, message: 'Password update failed' };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    updatePassword,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};