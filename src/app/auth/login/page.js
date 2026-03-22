'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader, CheckCircle, AlertCircle, Home } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isLoggedIn, loading: authLoading, error: authError, clearError } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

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
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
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
      const result = await login(formData.email, formData.password);

      if (result.success) {
        setSuccess(true);
        setFormData({ email: '', password: '' });
        
        // Redirect based on user role
        setTimeout(() => {
          const userRole = result.user?.role?.toLowerCase() || 'user';
          if (userRole === 'admin') {
            router.push('/admin/dashboard');
          } else if (userRole === 'moderator') {
            router.push('/moderator/dashboard');
          } else {
            router.push('/');
          }
        }, 500);
      } else {
        setError(result.error || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    // TODO: Implement OAuth login
    console.log(`Login with ${provider}`);
  };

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
              Welcome Back
            </h1>
            <p className="text-amber-200 text-sm mb-4">
              Sign in to your ChronoVault account
            </p>
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors border border-amber-700/50 hover:border-amber-600 rounded-lg hover:bg-amber-900/20"
              title="Go back to homepage"
            >
              <Home size={16} />
              <span>Back to Home</span>
            </button>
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
              <p className="text-green-200 text-sm">Login successful! Redirecting...</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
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
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-4 py-3 text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
                    validationErrors.email
                      ? 'border-red-500/50 focus:ring-red-500/30'
                      : 'border-amber-700/50 focus:ring-amber-500/30 focus:border-amber-600/50'
                  }`}
                  disabled={loading}
                />
              </div>
              {validationErrors.email && (
                <p className="text-red-400 text-xs mt-1.5">{validationErrors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-amber-100 text-sm font-medium">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-amber-400 hover:text-amber-300 transition font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full bg-amber-900/30 border rounded-lg pl-10 pr-12 py-3 text-amber-50 placeholder-amber-300/50 focus:outline-none focus:ring-2 transition ${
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
              {validationErrors.password && (
                <p className="text-red-400 text-xs mt-1.5">{validationErrors.password}</p>
              )}
            </div>

            {/* Remember Me */}
            <label className="flex items-center gap-2 text-amber-200 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-amber-600 bg-amber-900/30 text-amber-400 focus:ring-2 focus:ring-amber-500/30"
              />
              <span>Keep me signed in</span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:from-amber-600 disabled:to-amber-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-amber-700/30"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-amber-950/40 text-amber-300">or continue with</span>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
              disabled={loading}
              className="bg-amber-900/30 hover:bg-amber-800/50 border border-amber-700/50 rounded-lg py-2.5 transition disabled:opacity-50 flex items-center justify-center"
              title="Sign in with Google"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M12 2c-5.523 0-10 4.477-10 10s4.477 10 10 10 10-4.477 10-10-4.477-10-10-10zm-1.5 9.5h-4v-1h4V9h1v1.5h1.5v1H11.5V13h-1v-1.5z" clipRule="evenodd" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin('facebook')}
              disabled={loading}
              className="bg-amber-900/30 hover:bg-amber-800/50 border border-amber-700/50 rounded-lg py-2.5 transition disabled:opacity-50 flex items-center justify-center"
              title="Sign in with Facebook"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M12 2c-5.523 0-10 4.477-10 10s4.477 10 10 10 10-4.477 10-10-4.477-10-10-10zm0 18c4.41 0 8-3.59 8-8s-3.59-8-8-8-8 3.59-8 8 3.59 8 8 8zm-1-7v2h-2v2h2v3h2v-3h2v-2h-2v-2h-2z" clipRule="evenodd" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin('twitter')}
              disabled={loading}
              className="bg-amber-900/30 hover:bg-amber-800/50 border border-amber-700/50 rounded-lg py-2.5 transition disabled:opacity-50 flex items-center justify-center"
              title="Sign in with Twitter"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M12 2c-5.523 0-10 4.477-10 10s4.477 10 10 10 10-4.477 10-10-4.477-10-10-10zm3.24 7.36l-1.44.7.54 1.5-.77.15-.35-1.52-1.36.2.27 1.5-.8.02-.38-1.46-1.4-.08.5-1.5-.79-.03-.48 1.52-1.4-.21.35-1.48-.77-.1.36 1.5-1.36.05.53-1.46.8-.03.35 1.53 1.36-.22-.27-1.49.78-.02.38 1.48 1.4.08-.5 1.5.79.03.48-1.53 1.4.21-.35 1.48.77.1-.36-1.5 1.36-.05-.53 1.46-.8.03-.35-1.53-1.36.22.27 1.49-.78.02-.38-1.48-1.4-.08.5-1.5-.79-.03-.48 1.53-1.4-.21.35-1.48-.77-.1.36 1.5-1.36.05.53-1.46.8-.03.35 1.53 1.36-.22-.27-1.49.78-.02.38 1.48 1.4.08-.5 1.5.79.03.48-1.53z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Sign Up Link */}
          <p className="text-center text-amber-200 text-sm mt-8">
            Don&apos;t have an account?{' '}
            <Link
              href="/auth/register"
              className="text-amber-400 font-semibold hover:text-amber-300 transition"
            >
              Create account
            </Link>
          </p>
        </div>

        {/* Footer Text */}
        <p className="text-center text-amber-300/50 text-xs mt-6">
          By signing in, you agree to our{' '}
          <Link href="/terms" className="hover:text-amber-300 transition">
            Terms of Service
          </Link>
          {' '}and{' '}
          <Link href="/privacy" className="hover:text-amber-300 transition">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
}
