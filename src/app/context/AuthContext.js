// src/app/context/AuthContext.js
'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '../utils/api';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  /**
   * Check if user is authenticated on mount and restore session
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check auth status (optional endpoint - doesn't fail if not logged in)
        const response = await authAPI.checkAuth();
        
        if (response.authenticated && response.user) {
          setUser(response.user);
        } else {
          setUser(null);
        }
      } catch (err) {
        // No active session, user not logged in
        console.info('No active session');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * Login user with email and password
   */
  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.login(email, password);

      if (response.success && response.user) {
        setUser(response.user);
        return { success: true, user: response.user };
      }

      throw new Error(response.message || 'Login failed');
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please try again.';
      setError(errorMessage);
      console.error('Login error:', err);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Register new user
   */
  const register = useCallback(async (username, email, password, fullName) => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.register({
        username,
        email,
        password,
        fullName,
      });

      if (response.success && response.user) {
        setUser(response.user);
        return { success: true, user: response.user };
      }

      throw new Error(response.message || 'Registration failed');
    } catch (err) {
      const errorMessage = err.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      console.error('Registration error:', err);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Logout user
   */
  const logout = useCallback(async () => {
    try {
      setLoading(true);
      await authAPI.logout();
      setUser(null);
      setError(null);
      router.push('/');
    } catch (err) {
      console.error('Logout error:', err);
      // Still clear user even if API call fails
      setUser(null);
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  /**
   * Update user profile
   */
  const updateUser = useCallback(async (updates) => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.updateProfile(updates);

      if (response.user) {
        setUser(response.user);
        return { success: true, user: response.user };
      }

      throw new Error(response.message || 'Update failed');
    } catch (err) {
      const errorMessage = err.message || 'Failed to update profile';
      setError(errorMessage);
      console.error('Update error:', err);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Change password
   */
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      setError(null);
      const response = await authAPI.changePassword(currentPassword, newPassword);
      return { success: response.success, message: response.message };
    } catch (err) {
      const errorMessage = err.message || 'Failed to change password';
      setError(errorMessage);
      console.error('Change password error:', err);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Update avatar URL
   */
  const updateAvatar = useCallback(async (avatarUrl) => {
    try {
      setError(null);
      const response = await authAPI.updateAvatar(avatarUrl);
      if (response.user) {
        setUser(response.user);
      }
      return { success: response.success, user: response.user };
    } catch (err) {
      const errorMessage = err.message || 'Failed to update avatar';
      setError(errorMessage);
      console.error('Update avatar error:', err);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Upload avatar file
   */
  const uploadAvatarFile = useCallback(async (file) => {
    try {
      setError(null);
      const formData = new FormData();
      formData.append('avatar', file);
      const response = await authAPI.uploadAvatarFile(formData);
      if (response.user) {
        setUser(response.user);
      }
      return { success: response.success, user: response.user };
    } catch (err) {
      const errorMessage = err.message || 'Failed to upload avatar';
      setError(errorMessage);
      console.error('Upload avatar error:', err);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Delete avatar
   */
  const deleteAvatar = useCallback(async () => {
    try {
      setError(null);
      const response = await authAPI.deleteAvatar();
      if (response.user) {
        setUser(response.user);
      }
      return { success: response.success };
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete avatar';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Delete account
   */
  const deleteAccount = useCallback(async (password) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.deleteAccount(password);
      setUser(null);
      router.push('/');
      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete account';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [router]);

  /**
   * Get trusted devices
   */
  const getTrustedDevices = useCallback(async () => {
    try {
      setError(null);
      const response = await authAPI.getTrustedDevices();
      return { success: true, devices: response.data };
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch devices';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Verify device
   */
  const verifyDevice = useCallback(async (fingerprint, verificationCode) => {
    try {
      setError(null);
      const response = await authAPI.verifyDevice(fingerprint, verificationCode);
      return { success: true, device: response.data };
    } catch (err) {
      const errorMessage = err.message || 'Failed to verify device';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Remove trusted device
   */
  const removeTrustedDevice = useCallback(async (fingerprint) => {
    try {
      setError(null);
      const response = await authAPI.removeTrustedDevice(fingerprint);
      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Failed to remove device';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Refresh user data from backend
   */
  const refreshUser = useCallback(async () => {
    try {
      const response = await authAPI.checkAuth();
      if (response.authenticated && response.user) {
        setUser(response.user);
        return { success: true, user: response.user };
      } else {
        setUser(null);
        return { success: true, user: null };
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to refresh user data';
      console.error('Refresh user error:', err);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Clear error message
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateUser,
    changePassword,
    updateAvatar,
    uploadAvatarFile,
    deleteAvatar,
    deleteAccount,
    getTrustedDevices,
    verifyDevice,
    removeTrustedDevice,
    refreshUser,
    clearError,
    // most components expect `isLoggedIn`, but a few older
    // pages (product detail) were still destructuring
    // `isAuthenticated`.  Provide both to keep things working.
    isLoggedIn: !!user,
    isAuthenticated: !!user, // alias for backwards compatibility
  }; 

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};