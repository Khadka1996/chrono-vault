'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register, user, isLoggedIn, loading: authLoading, error: authError, clearError } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn && !authLoading) {
      const userRole = user?.role?.toLowerCase() || 'user';
      if (userRole === 'admin') {
        router.push('/admin/dashboard');
      } else if (userRole === 'moderator') {
        router.push('/moderator/dashboard');
      } else {
        router.push('/');
      }
    }
  }, [isLoggedIn, authLoading, user, router]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error || authError) {
      const timer = setTimeout(() => {
        setError('');
        clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, authError, clearError]);

  const validateForm = () => {
    const errors = {};

    // Username validation
    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    } else if (formData.username.length > 30) {
      errors.username = 'Username must be less than 30 characters';
    } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.username)) {
      errors.username = 'Username can only contain letters, numbers, underscore and dash';
    }

    // Full Name validation
    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required';
    } else if (formData.fullName.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      errors.password = 'Password must contain at least one uppercase letter';
    } else if (!/(?=.*[a-z])/.test(formData.password)) {
      errors.password = 'Password must contain at least one lowercase letter';
    } else if (!/(?=.*\d)/.test(formData.password)) {
      errors.password = 'Password must contain at least one number';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Terms acceptance
    if (!agreeToTerms) {
      errors.terms = 'You must agree to the terms and conditions';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const result = await register(
        formData.username,
        formData.email,
        formData.password,
        formData.fullName
      );

      if (result.success) {
        setSuccess(true);
        setFormData({
          username: '',
          email: '',
          fullName: '',
          password: '',
          confirmPassword: '',
        });

        // Redirect after showing success message
        // New users are regular users, so redirect to home
        setTimeout(() => {
          router.push('/');
        }, 500);
      } else {
        setError(result.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    let strength = 0;

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength < 2) return { level: 'weak', color: 'bg-red-500', text: 'Weak' };
    if (strength < 4) return { level: 'fair', color: 'bg-amber-500', text: 'Fair' };
    if (strength < 5) return { level: 'good', color: 'bg-blue-500', text: 'Good' };
    return { level: 'strong', color: 'bg-green-500', text: 'Strong' };
  };

  const passwordStrength = getPasswordStrength();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 animate-spin text-amber-300" />
          <p className="text-amber-100">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8 shadow-2xl">
          
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-serif font-bold text-amber-50 mb-2">
              Join ChronoVault
            </h1>
            <p className="text-amber-200 text-sm">
              Create your account to start collecting treasures
            </p>
          </div>

          {/* Alert Messages */}
          {(error || authError) && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex gap-3 items-start animate-in slide-in-from-top">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-200 text-sm">{error || authError}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg flex gap-3 items-start animate-in slide-in-from-top">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-green-200 text-sm">Account created successfully! Redirecting...</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name Input */}
            <div>
              <label className="block text-amber-100 text-sm font-medium mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 pointer-events-none" />
                <input
                  type="text"
                  name="fullName"
                  placeholder="John Collector"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
                    validationErrors.fullName
                      ? 'border-red-500/50 focus:ring-red-500/30'
                      : 'border-amber-700/50 focus:ring-amber-500/30 focus:border-amber-600/50'
                  }`}
                  disabled={loading}
                />
              </div>
              {validationErrors.fullName && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.fullName}</p>
              )}
            </div>

            {/* Username Input */}
            <div>
              <label className="block text-amber-100 text-sm font-medium mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 pointer-events-none" />
                <input
                  type="text"
                  name="username"
                  placeholder="collector_2024"
                  value={formData.username}
                  onChange={handleChange}
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
                    validationErrors.username
                      ? 'border-red-500/50 focus:ring-red-500/30'
                      : 'border-amber-700/50 focus:ring-amber-500/30 focus:border-amber-600/50'
                  }`}
                  disabled={loading}
                />
              </div>
              {validationErrors.username && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.username}</p>
              )}
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-amber-100 text-sm font-medium mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 pointer-events-none" />
                <input
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-4 py-2.5 text-sm text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
                    validationErrors.email
                      ? 'border-red-500/50 focus:ring-red-500/30'
                      : 'border-amber-700/50 focus:ring-amber-500/30 focus:border-amber-600/50'
                  }`}
                  disabled={loading}
                />
              </div>
              {validationErrors.email && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-amber-100 text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-12 py-2.5 text-sm text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
                    validationErrors.password
                      ? 'border-red-500/50 focus:ring-red-500/30'
                      : 'border-amber-700/50 focus:ring-amber-500/30 focus:border-amber-600/50'
                  }`}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-300 transition disabled:opacity-50"
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2 space-y-2">
                  <div className="flex gap-1">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 h-1 rounded-full transition ${
                          i < (['weak', 'fair', 'good', 'strong'].indexOf(passwordStrength.level) + 1)
                            ? passwordStrength.color
                            : 'bg-amber-700/30'
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-xs font-medium ${
                    passwordStrength.color === 'bg-red-500' ? 'text-red-400' :
                    passwordStrength.color === 'bg-amber-500' ? 'text-amber-400' :
                    passwordStrength.color === 'bg-blue-500' ? 'text-blue-400' :
                    'text-green-400'
                  }`}>
                    Password strength: {passwordStrength.text}
                  </p>
                </div>
              )}

              {validationErrors.password && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.password}</p>
              )}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label className="block text-amber-100 text-sm font-medium mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-12 py-2.5 text-sm text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
                    validationErrors.confirmPassword
                      ? 'border-red-500/50 focus:ring-red-500/30'
                      : 'border-amber-700/50 focus:ring-amber-500/30 focus:border-amber-600/50'
                  }`}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-300 transition disabled:opacity-50"
                  disabled={loading}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {validationErrors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.confirmPassword}</p>
              )}
            </div>

            {/* Terms Checkbox */}
            <label className="flex items-start gap-2 text-amber-200 text-sm cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => {
                  setAgreeToTerms(e.target.checked);
                  if (validationErrors.terms) {
                    setValidationErrors(prev => ({
                      ...prev,
                      terms: '',
                    }));
                  }
                }}
                className="w-4 h-4 mt-0.5 rounded border-amber-600 bg-amber-900/30 text-amber-400 focus:ring-2 focus:ring-amber-500/30"
              />
              <span>
                I agree to ChronoVault's{' '}
                <Link href="/terms" className="text-amber-400 hover:text-amber-300 transition">
                  Terms of Service
                </Link>
                {' '}and{' '}
                <Link href="/privacy" className="text-amber-400 hover:text-amber-300 transition">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {validationErrors.terms && (
              <p className="text-red-400 text-xs -mt-1">{validationErrors.terms}</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:from-amber-600 disabled:to-amber-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl mt-6"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Sign In Link */}
          <p className="text-center text-amber-200 text-sm mt-6">
            Already have an account?{' '}
            <Link
              href="/auth/login"
              className="text-amber-400 font-semibold hover:text-amber-300 transition"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Footer Text */}
        <p className="text-center text-amber-300/50 text-xs mt-6">
          By creating an account, you agree to our platform&apos;s terms and conditions
        </p>
      </div>
    </div>
  );
}
