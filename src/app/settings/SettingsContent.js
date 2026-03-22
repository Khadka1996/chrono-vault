'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { userStatsAPI } from '@/app/utils/api';
import { userAPI, orderAPI } from '@/lib/api';
import MapPicker from '@/app/components/MapPicker';
import { 
  User, LogOut, Settings, Shield, Bell, Lock, Eye, EyeOff, Check, X, Upload, MapPin, Phone, Loader, AlertCircle, Plus, Home, Briefcase, ShoppingBag, Calendar, DollarSign
} from 'lucide-react';

export default function SettingsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoggedIn, loading, logout, changePassword, deleteAccount, updateAvatar, uploadAvatarFile, refreshUser } = useAuth();
  
  // Get initial tab from URL params
  const initialTab = searchParams?.get('tab') || 'account';
  const returnTo = searchParams?.get('returnTo');
  const verificationError = searchParams?.get('error');
  
  const [activeTab, setActiveTab] = useState(initialTab); // 'account', 'security', 'notifications', 'verification'
  const [editData, setEditData] = useState({
    fullName: '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [phone, setPhone] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    label: 'home',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Nepal',
    latitude: '',
    longitude: ''
  });
  const [verifyingAddress, setVerifyingAddress] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Initialize editData from user data
  useEffect(() => {
    if (user) {
      setEditData({ fullName: user.fullName || user.username || '' });
      setAvatarPreview(user.avatar || null);
      setPhone(user.phone || '');
    }
  }, [user]);

  // Fetch addresses when component mounts or user changes
  useEffect(() => {
    if (user && user._id) {
      fetchAddresses();
    }
  }, [user]);

  // Fetch orders when activeTab changes to 'orders'
  useEffect(() => {
    if (activeTab === 'orders' && user && user._id) {
      fetchOrders();
    }
  }, [activeTab, user]);

  const fetchAddresses = async () => {
    setAddressLoading(true);
    try {
      console.log('Fetching addresses...');
      const response = await userAPI.getAddresses();
      console.log('Addresses response:', response);
      
      // Handle different response structures
      let addressesArray = [];
      if (response.data && Array.isArray(response.data)) {
        addressesArray = response.data;
      } else if (response.data && response.data.addresses && Array.isArray(response.data.addresses)) {
        addressesArray = response.data.addresses;
      } else if (response.addresses && Array.isArray(response.addresses)) {
        addressesArray = response.addresses;
      } else if (Array.isArray(response)) {
        addressesArray = response;
      }
      
      console.log('Setting addresses:', addressesArray);
      setAddresses(addressesArray);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
      setAddresses([]);
    } finally {
      setAddressLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const response = await orderAPI.list({ limit: 50 });
      let ordersArray = [];
      
      // Handle different response structures
      if (response.data && Array.isArray(response.data)) {
        ordersArray = response.data;
      } else if (response.orders && Array.isArray(response.orders)) {
        ordersArray = response.orders;
      } else if (Array.isArray(response)) {
        ordersArray = response;
      }
      
      setOrders(ordersArray);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setMessage({ type: 'error', text: 'Please enter a valid 10-digit phone number' });
      return;
    }
    setSendingOtp(true);
    try {
      // Normalize phone: if starts with + use as-is, otherwise assume local and prefix +977 (Nepal)
      const digitsOnly = phone.replace(/\D/g, '');
      let fullPhone = phone.trim();
      if (!fullPhone.startsWith('+')) {
        // if user entered leading 0, strip it
        const noLeadingZero = digitsOnly.replace(/^0+/, '');
        fullPhone = `+977${noLeadingZero}`;
      }
      
      console.log('Sending OTP to:', fullPhone);
      const response = await userAPI.sendPhoneOTP({ phone: fullPhone });
      console.log('OTP send response:', response);
      
      setOtpSent(true);
      setMessage({ type: 'success', text: 'OTP sent to your phone' });
    } catch (error) {
      console.error('Send OTP error:', error);
      
      // Better error messaging
      let errorText = error.message || 'Failed to send OTP';
      
      if (error.status === 503) {
        errorText = 'SMS service temporarily unavailable. Please try again later.';
      } else if (error.status === 429) {
        errorText = 'Too many OTP requests. Please wait a few minutes before trying again.';
      } else if (error.message?.includes('Invalid phone number')) {
        errorText = 'Please enter a valid phone number with country code (e.g., +977xxxxxxxxxx)';
      }
      
      setMessage({ type: 'error', text: errorText });
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!phoneOtp || phoneOtp.length < 4) {
      setMessage({ type: 'error', text: 'Please enter the OTP' });
      return;
    }
    setVerifyingOtp(true);
    try {
      console.log('Verifying OTP:', phoneOtp);
      const response = await userAPI.verifyPhoneOTP({ otp: phoneOtp });
      console.log('OTP verify response:', response);
      
      setOtpSent(false);
      setPhoneOtp('');
      setMessage({ type: 'success', text: 'Phone verified successfully!' });
      await refreshUser();
      
      // If they came from checkout, redirect back after verification
      if (returnTo) {
        setTimeout(() => router.push(returnTo), 1500);
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      setMessage({ type: 'error', text: error.message || 'OTP verification failed' });
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleAddAddress = async () => {
    // Validate required fields
    if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.zipCode || !newAddress.country) {
      setMessage({ type: 'error', text: 'Please fill all required fields' });
      return;
    }

    // Validate label
    if (!newAddress.label) {
      setMessage({ type: 'error', text: 'Please select an address type' });
      return;
    }

    // Check if address with same label already exists
    const addressExists = addresses.some(addr => addr.label === newAddress.label);
    if (addressExists) {
      setMessage({ 
        type: 'error', 
        text: `An address with label "${newAddress.label}" already exists. Please edit it or use a different label.` 
      });
      return;
    }

    setVerifyingAddress(true);
    try {
      const payload = {
        street: newAddress.street,
        city: newAddress.city,
        state: newAddress.state,
        zipCode: newAddress.zipCode,
        country: newAddress.country,
        label: newAddress.label
      };
      
      // Add coordinates if provided
      if (newAddress.latitude && newAddress.longitude) {
        payload.latitude = parseFloat(newAddress.latitude);
        payload.longitude = parseFloat(newAddress.longitude);
      }

      console.log('Adding address with payload:', payload);
      const response = await userAPI.addAddress(payload);
      console.log('Add address response:', response);

      setMessage({ type: 'success', text: 'Address added successfully!' });
      
      // Reset form
      setNewAddress({
        label: 'home',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'Nepal',
        latitude: '',
        longitude: ''
      });
      
      // Refresh addresses and user data
      await fetchAddresses();
      await refreshUser();
      
      // If they came from checkout, redirect back after verification
      if (returnTo) {
        setTimeout(() => router.push(returnTo), 1500);
      }
    } catch (error) {
      console.error('Add address error:', error);
      
      // Better error messages for specific cases
      let errorMessage = error.message || 'Failed to add address';
      
      // Handle duplicate address label error
      if (error.message?.includes('already exists')) {
        errorMessage = `${error.message} - You can edit the existing address or use a different label.`;
      }
      // Handle validation errors
      else if (error.data?.errors && Array.isArray(error.data.errors)) {
        errorMessage = error.data.errors.map(e => e.message || e).join(', ');
      }
      // Handle field-specific validation errors
      else if (error.data?.errors && typeof error.data.errors === 'object') {
        const fieldErrors = Object.entries(error.data.errors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join(', ');
        if (fieldErrors) errorMessage = fieldErrors;
      }
      
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setVerifyingAddress(false);
    }
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (loading) return;

    if (!isLoggedIn) {
      router.push('/auth/login');
      return;
    }
    
    // Redirect admins and mods to their dashboards
    if (user) {
      const userRole = user.role?.toLowerCase();
      if (userRole === 'admin') {
        router.push('/admin/dashboard');
      } else if (userRole === 'moderator') {
        router.push('/moderator/dashboard');
      }
    }
  }, [isLoggedIn, loading, user, router]);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    if (!editData.fullName.trim()) {
      setMessage({ type: 'error', text: 'Full name cannot be empty' });
      return;
    }

    setSaving(true);
    try {
      // Call backend API to update profile
      const response = await userAPI.updateProfile({
        fullName: editData.fullName.trim(),
      });

      console.log('Profile update response:', response);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      
      // Refresh user data from backend
      await refreshUser();
      
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 3000);
    } catch (error) {
      console.error('Profile update error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be less than 5MB' });
      return;
    }

    setSaving(true);
    try {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to backend
      await uploadAvatarFile(file);

      setMessage({ type: 'success', text: 'Avatar updated successfully!' });
      
      // Refresh user data from backend
      await refreshUser();
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Avatar upload error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to upload avatar' });
      // Reset to current user avatar on error
      setAvatarPreview(user?.avatar || null);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    // Validate passwords
    if (!passwordData.currentPassword) {
      setMessage({ type: 'error', text: 'Current password is required' });
      return;
    }

    if (!passwordData.newPassword) {
      setMessage({ type: 'error', text: 'New password is required' });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters' });
      return;
    }

    // Check password requirements
    const hasLower = /[a-z]/.test(passwordData.newPassword);
    const hasUpper = /[A-Z]/.test(passwordData.newPassword);
    const hasNumber = /[0-9]/.test(passwordData.newPassword);
    const hasSpecial = /[@$!%*?&]/.test(passwordData.newPassword);

    if (!hasLower || !hasUpper || !hasNumber || !hasSpecial) {
      setMessage({ 
        type: 'error', 
        text: 'Password must contain: lowercase, uppercase, number, and special character (@$!%*?&)' 
      });
      return;
    }

    setSaving(true);
    try {
      // Use changePassword from AuthContext
      await changePassword(passwordData.currentPassword, passwordData.newPassword);

      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Password change error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to change password' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you absolutely sure? This action cannot be undone.')) {
      try {
        await deleteAccount();
        setMessage({ type: 'success', text: 'Account deleted successfully' });
        setTimeout(() => router.push('/auth/login'), 2000);
      } catch (error) {
        console.error('Delete account error:', error);
        setMessage({ type: 'error', text: error.message || 'Failed to delete account' });
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-300 mx-auto mb-4"></div>
          <p className="text-amber-100">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn || !user) {
    return null;
  }

  // Check if user has verified phone and at least one verified address
  const hasVerifiedPhone = user?.phoneVerified === true;
  const hasVerifiedAddress = Array.isArray(addresses) && addresses.some(a => a.verified === true);
  const needsVerification = !hasVerifiedPhone || !hasVerifiedAddress;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/60 to-amber-900/60 backdrop-blur-xl border border-amber-700/50 rounded-3xl p-8 mb-8">
          <h1 className="text-4xl font-serif font-bold text-amber-50 flex items-center gap-3">
            <Settings className="w-10 h-10" />
            Settings
          </h1>
          <p className="text-amber-200 mt-2">Manage your account settings and preferences</p>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg border flex items-center gap-2 ${
            message.type === 'success' 
              ? 'bg-green-600/20 border-green-500/50 text-green-200' 
              : 'bg-red-600/20 border-red-500/50 text-red-200'
          }`}>
            {message.type === 'success' ? <Check className="w-5 h-5 flex-shrink-0" /> : <X className="w-5 h-5 flex-shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8 flex-wrap">
          <button
            onClick={() => setActiveTab('account')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'account'
                ? 'bg-amber-500 text-amber-950 shadow-lg'
                : 'bg-amber-950/40 text-amber-100 border border-amber-700/50 hover:border-amber-600/50'
            }`}
          >
            <User className="w-5 h-5" />
            Account
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'security'
                ? 'bg-amber-500 text-amber-950 shadow-lg'
                : 'bg-amber-950/40 text-amber-100 border border-amber-700/50 hover:border-amber-600/50'
            }`}
          >
            <Lock className="w-5 h-5" />
            Security
          </button>
          <button
            onClick={() => setActiveTab('verification')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'verification'
                ? 'bg-amber-500 text-amber-950 shadow-lg'
                : 'bg-amber-950/40 text-amber-100 border border-amber-700/50 hover:border-amber-600/50'
            }`}
          >
            <Shield className="w-5 h-5" />
            Verification
            {needsVerification && (
              <span className="ml-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'notifications'
                ? 'bg-amber-500 text-amber-950 shadow-lg'
                : 'bg-amber-950/40 text-amber-100 border border-amber-700/50 hover:border-amber-600/50'
            }`}
          >
            <Bell className="w-5 h-5" />
            Notifications
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'bg-amber-500 text-amber-950 shadow-lg'
                : 'bg-amber-950/40 text-amber-100 border border-amber-700/50 hover:border-amber-600/50'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            Purchase History
          </button>
        </div>

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8">
            <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6">Update Profile</h2>

            <div className="space-y-6">
              {/* Profile Picture Upload */}
              <div>
                <label className="block text-amber-200 text-sm font-medium mb-3">Profile Picture</label>
                <div className="flex items-center gap-6 flex-wrap">
                  {/* Current Avatar */}
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-2xl font-bold text-white overflow-hidden flex-shrink-0">
                    {avatarPreview ? (
                      <img 
                        src={avatarPreview} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{(user?.fullName || user?.username || 'U')[0].toUpperCase()}</span>
                    )}
                  </div>
                  
                  {/* Upload Button */}
                  <div className="flex-1 min-w-[200px]">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      disabled={saving}
                      className="hidden"
                      id="avatar-upload"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className={`w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                        saving ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      <Upload className="w-5 h-5" />
                      {saving ? 'Uploading...' : 'Choose Image'}
                    </label>
                    <p className="text-amber-400 text-xs mt-2">JPG, PNG or GIF. Max 5MB.</p>
                  </div>
                </div>
              </div>

              {/* Full Name - Editable */}
              <div>
                <label className="block text-amber-200 text-sm font-medium mb-2">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={editData.fullName}
                  onChange={handleEditChange}
                  placeholder="Enter your full name"
                  className="w-full bg-black/30 border border-amber-600/50 rounded-lg px-4 py-3 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-600 disabled:opacity-50"
                  disabled={saving}
                />
              </div>

              {/* Save Button */}
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-amber-950 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {saving ? <Loader className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              {/* Info Section */}
              <div className="bg-amber-600/20 border border-amber-500/50 rounded-lg p-4 space-y-2">
                <p className="text-amber-200 text-sm">
                  <span className="font-semibold">Email:</span> {user.email}
                </p>
                <p className="text-amber-200 text-sm">
                  <span className="font-semibold">Username:</span> {user.username}
                </p>
                <p className="text-amber-200 text-sm">
                  <span className="font-semibold">Account Type:</span> {user.role?.charAt(0).toUpperCase() + user.role?.slice(1) || 'User'}
                </p>
                <p className="text-amber-400 text-xs mt-3">
                  Email and Username cannot be changed
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Change Password */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
                <Lock className="w-6 h-6" />
                Change Password
              </h2>

              <div className="space-y-4">
                {/* Current Password */}
                <div>
                  <label className="block text-amber-200 text-sm font-medium mb-2">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPasswords.current ? 'text' : 'password'}
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter your current password"
                      className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-3 pr-10 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                      className="absolute right-3 top-3 text-amber-400 hover:text-amber-300"
                    >
                      {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-amber-200 text-sm font-medium mb-2">New Password</label>
                  <div className="relative">
                    <input
                      type={showPasswords.new ? 'text' : 'password'}
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter your new password"
                      className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-3 pr-10 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                      className="absolute right-3 top-3 text-amber-400 hover:text-amber-300"
                    >
                      {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-amber-200 text-sm font-medium mb-2">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showPasswords.confirm ? 'text' : 'password'}
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm your new password"
                      className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-3 pr-10 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                      className="absolute right-3 top-3 text-amber-400 hover:text-amber-300"
                    >
                      {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleChangePassword}
                  disabled={saving}
                  className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-amber-950 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  {saving ? <Loader className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
                  {saving ? 'Updating...' : 'Change Password'}
                </button>
              </div>
            </div>

            {/* Delete Account */}
            <div className="bg-red-950/40 backdrop-blur-xl border border-red-700/50 rounded-2xl p-8">
              <h2 className="text-2xl font-serif font-bold text-red-50 mb-2">Delete Account</h2>
              <p className="text-red-200 mb-6">Permanently delete your account and all associated data. This action cannot be undone.</p>
              <button
                onClick={handleDeleteAccount}
                className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Delete My Account
              </button>
            </div>
          </div>
        )}

        {/* Verification Tab */}
        {activeTab === 'verification' && (
          <div className="space-y-6">
            {/* Verification Warning */}
            {(verificationError || needsVerification) && (
              <div className="bg-amber-950/60 border border-amber-600/50 rounded-2xl p-6 flex gap-4">
                <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-amber-200 font-semibold mb-2">Verification Required for Checkout</h3>
                  <p className="text-amber-300 text-sm">Please complete the following steps to proceed with your purchase:</p>
                  <ul className="text-amber-300 text-sm mt-3 space-y-1">
                    <li className="flex items-center gap-2">
                      {hasVerifiedPhone ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <X className="w-4 h-4 text-red-400" />
                      )}
                      Phone verification (optional)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-400" />
                      Address added (required for checkout)
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* Phone Verification */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
                <Phone className="w-6 h-6" />
                Phone Verification
              </h2>
              
              {hasVerifiedPhone ? (
                <div className="flex items-center gap-3 p-4 bg-green-950/30 border border-green-600/50 rounded-lg">
                  <Check className="w-6 h-6 text-green-400" />
                  <div>
                    <p className="text-green-200 font-semibold">Phone Verified</p>
                    <p className="text-green-300 text-sm">{user.phone}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-amber-200 text-sm font-medium mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9841234567"
                      disabled={otpSent}
                      className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-3 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-600 disabled:opacity-50"
                    />
                  </div>

                  {!otpSent ? (
                    <button
                      onClick={handleSendOtp}
                      disabled={sendingOtp}
                      className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-amber-950 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      {sendingOtp ? <Loader className="w-5 h-5 animate-spin" /> : <Phone className="w-5 h-5" />}
                      {sendingOtp ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-amber-200 text-sm font-medium mb-2">Enter OTP</label>
                        <input
                          type="text"
                          value={phoneOtp}
                          onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ''))}
                          placeholder="000000"
                          maxLength="6"
                          className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-3 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-600 text-center text-2xl tracking-widest"
                        />
                      </div>
                      <button
                        onClick={handleVerifyOtp}
                        disabled={verifyingOtp}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                      >
                        {verifyingOtp ? <Loader className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                        {verifyingOtp ? 'Verifying...' : 'Verify OTP'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Address Management */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
                <MapPin className="w-6 h-6" />
                Address Management
              </h2>

              {/* Existing Addresses */}
              {addressLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader className="w-8 h-8 text-amber-500 animate-spin" />
                </div>
              ) : addresses.length > 0 ? (
                <div className="mb-8">
                  <h3 className="text-amber-200 font-semibold mb-4">Your Addresses</h3>
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <div key={addr._id} className={`p-4 rounded-lg border transition-colors ${
                        addr.verified
                          ? 'bg-green-950/20 border-green-600/30'
                          : 'bg-amber-900/20 border-amber-600/30'
                      }`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {addr.label === 'home' ? (
                                <Home className="w-4 h-4 text-amber-400" />
                              ) : (
                                <Briefcase className="w-4 h-4 text-amber-400" />
                              )}
                              <p className="text-amber-100 font-semibold capitalize">{addr.label}</p>
                            </div>
                            <p className="text-amber-300 text-sm">{addr.street}</p>
                            <p className="text-amber-400 text-sm">{addr.city}, {addr.state} {addr.zipCode}</p>
                            <p className="text-amber-400 text-sm">{addr.country}</p>
                          </div>
                          {addr.isDefault && (
                            <div className="flex items-center gap-1 px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-xs">
                              <Check className="w-3 h-3" />
                              Default
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Add New Address */}
              {addresses.length < 2 ? (
                <div className="bg-black/30 rounded-lg p-6 border border-amber-700/30">
                  <h3 className="text-amber-200 font-semibold mb-4">
                    {addresses.length === 0 ? 'Add Your First Address' : 'Add Another Address'}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-amber-200 text-sm font-medium mb-2">Address Type</label>
                      <select
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                        className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-2 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="home">Home</option>
                        <option value="office">Office</option>
                      </select>
                    </div>
                    
                    <input
                      type="text"
                      placeholder="Street Address *"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                      className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-2 text-amber-100 placeholder-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input
                        type="text"
                        placeholder="City *"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                        className="bg-black/30 border border-amber-700/30 rounded-lg px-4 py-2 text-amber-100 placeholder-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <input
                        type="text"
                        placeholder="State *"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                        className="bg-black/30 border border-amber-700/30 rounded-lg px-4 py-2 text-amber-100 placeholder-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <input
                        type="text"
                        placeholder="Zip Code *"
                        value={newAddress.zipCode}
                        onChange={(e) => setNewAddress({...newAddress, zipCode: e.target.value})}
                        className="bg-black/30 border border-amber-700/30 rounded-lg px-4 py-2 text-amber-100 placeholder-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    
                    <input
                      type="text"
                      placeholder="Country *"
                      value={newAddress.country}
                      onChange={(e) => setNewAddress({...newAddress, country: e.target.value})}
                      className="w-full bg-black/30 border border-amber-700/30 rounded-lg px-4 py-2 text-amber-100 placeholder-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />

                    {/* Map picker for coordinates */}
                    <div className="mt-4">
                      <label className="block text-amber-200 text-sm font-medium mb-2">
                        Pin Location on Map (Optional)
                      </label>
                      <MapPicker
                        initialCoordinates={newAddress.latitude && newAddress.longitude ? [parseFloat(newAddress.longitude), parseFloat(newAddress.latitude)] : null}
                        onLocationSelect={(coords) => {
                          setNewAddress(prev => ({
                            ...prev,
                            longitude: coords[0].toString(),
                            latitude: coords[1].toString()
                          }));
                        }}
                      />
                    </div>

                    <button
                      onClick={handleAddAddress}
                      disabled={verifyingAddress}
                      className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-amber-950 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      {verifyingAddress ? <Loader className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                      {verifyingAddress ? 'Adding Address...' : 'Add Address'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-yellow-200 text-sm">
                  You already have two addresses. Edit or verify the existing ones instead of adding more.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8">
            <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
              <Bell className="w-6 h-6" />
              Notification Preferences
            </h2>

            <div className="space-y-4">
              <NotificationToggle label="Order Updates" defaultChecked={true} />
              <NotificationToggle label="Wishlist Item Price Drop" defaultChecked={true} />
              <NotificationToggle label="New Collections" defaultChecked={false} />
              <NotificationToggle label="Weekly Newsletter" defaultChecked={false} />
            </div>
          </div>
        )}

        {/* Purchase History Tab */}
        {activeTab === 'orders' && (
          <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8">
            <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6" />
              Purchase History
            </h2>

            {ordersLoading ? (
              <div className="flex items-center justify-center gap-3 p-8">
                <Loader className="w-6 h-6 text-amber-500 animate-spin" />
                <p className="text-amber-200">Loading your orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center p-8 bg-black/20 rounded-lg border border-amber-700/30">
                <ShoppingBag className="w-12 h-12 text-amber-500 mx-auto mb-4 opacity-50" />
                <p className="text-amber-200">No orders yet</p>
                <p className="text-amber-300 text-sm mt-2">Start shopping to build your purchase history</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-amber-700/50">
                      <th className="text-left px-4 py-3 text-amber-300 font-semibold">Order ID</th>
                      <th className="text-left px-4 py-3 text-amber-300 font-semibold">Date</th>
                      <th className="text-left px-4 py-3 text-amber-300 font-semibold">Amount</th>
                      <th className="text-left px-4 py-3 text-amber-300 font-semibold">Status</th>
                      <th className="text-left px-4 py-3 text-amber-300 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id} className="border-b border-amber-700/30 hover:bg-black/30 transition-colors">
                        <td className="px-4 py-3 text-amber-100 font-mono text-sm">
                          {order._id?.slice(-8) || order.id?.slice(-8) || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-amber-100">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-amber-100 font-semibold flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {order.totalAmount || order.total || 'N/A'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            order.status === 'completed' ? 'bg-green-900/40 text-green-300 border border-green-700/50'
                            : order.status === 'pending' ? 'bg-yellow-900/40 text-yellow-300 border border-yellow-700/50'
                            : order.status === 'cancelled' ? 'bg-red-900/40 text-red-300 border border-red-700/50'
                            : 'bg-amber-900/40 text-amber-300 border border-amber-700/50'
                          }`}>
                            {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Unknown'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <a 
                            href={`/orders/${order._id || order.id}`}
                            className="text-amber-400 hover:text-amber-300 font-semibold transition-colors"
                          >
                            View Details →
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationToggle({ label, defaultChecked }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-amber-700/30 hover:border-amber-600/50 transition-colors">
      <span className="text-amber-100">{label}</span>
      <button
        type="button"
        onClick={() => setChecked(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 ${
          checked ? 'bg-amber-500' : 'bg-amber-900'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
