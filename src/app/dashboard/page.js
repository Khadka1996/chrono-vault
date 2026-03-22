'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/app/context/AuthContext';
import { Heart, Package, Coins, TrendingUp, LogOut, Settings, User } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoggedIn, loading } = useAuth();

  // Redirect based on role
  useEffect(() => {
    if (loading) return;

    if (!isLoggedIn) {
      router.push('/auth/login');
      return;
    }

    const userRole = user?.role?.toLowerCase() || 'user';
    if (userRole === 'admin') {
      router.push('/admin/dashboard');
      return;
    }
    if (userRole === 'moderator') {
      router.push('/moderator/dashboard');
      return;
    }
    // Regular users go to home
    if (userRole === 'user') {
      router.push('/');
      return;
    }
  }, [isLoggedIn, loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-300 mx-auto mb-4"></div>
          <p className="text-amber-100">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Welcome Section */}
        <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-8 mb-8">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <h1 className="text-4xl font-serif font-bold text-amber-50 mb-2">
                Welcome back, {user?.fullName || user?.username}! 👋
              </h1>
              <p className="text-amber-200">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-amber-300 mb-2">Account Status</p>
              <div className="inline-flex items-center gap-2 bg-green-500/20 border border-green-500/50 rounded-lg px-4 py-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-green-300 font-medium">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard 
            icon={<Coins className="w-6 h-6" />}
            label="Collections"
            value="12"
            trend="+2 this month"
            color="amber"
          />
          <StatCard 
            icon={<Heart className="w-6 h-6" />}
            label="Wishlist"
            value="8"
            trend="3 items saved"
            color="rose"
          />
          <StatCard 
            icon={<Package className="w-6 h-6" />}
            label="Orders"
            value="5"
            trend="2 pending"
            color="blue"
          />
          <StatCard 
            icon={<TrendingUp className="w-6 h-6" />}
            label="Total Value"
            value="$15.2K"
            trend="+$2.1K since last month"
            color="emerald"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Recent Activity */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-4">Recent Activity</h2>
              <div className="space-y-4">
                <ActivityItem 
                  action="Added to collection"
                  item="1924 Gold Sovereign"
                  time="2 hours ago"
                  type="add"
                />
                <ActivityItem 
                  action="Bid placed"
                  item="Victorian Diamond Ring"
                  time="5 hours ago"
                  type="bid"
                />
                <ActivityItem 
                  action="Item purchased"
                  item="Ancient Roman Coin Set"
                  time="1 day ago"
                  type="purchase"
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <ActionButton 
                href="/collections"
                icon={<Coins className="w-5 h-5" />}
                label="Browse Collections"
                description="Explore rare items"
              />
              <ActionButton 
                href="/profile"
                icon={<User className="w-5 h-5" />}
                label="Edit Profile"
                description="Update your info"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            
            {/* Profile Card */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-amber-950" />
                </div>
                <h3 className="text-xl font-semibold text-amber-50 mb-1">
                  {user?.fullName || user?.username}
                </h3>
                <p className="text-amber-300 text-sm mb-4">{user?.email}</p>
                <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/50 rounded-full px-3 py-1 mb-4">
                  <span className="text-xs font-medium text-amber-300">Collector</span>
                </div>
              </div>
              
              <div className="border-t border-amber-700/30 pt-4 mt-4 space-y-2">
                <Link 
                  href="/profile"
                  className="block w-full text-center py-2 text-amber-300 hover:text-amber-100 transition text-sm font-medium"
                >
                  View Full Profile
                </Link>
                <Link 
                  href="/settings"
                  className="block w-full text-center py-2 text-amber-300 hover:text-amber-100 transition text-sm font-medium"
                >
                  Account Settings
                </Link>
              </div>
            </div>

            {/* Logout Card */}
            <div className="bg-red-950/30 backdrop-blur-xl border border-red-700/30 rounded-2xl p-6">
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 hover:text-red-300 font-medium transition"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, trend, color }) {
  const colors = {
    amber: 'from-amber-500/20 to-amber-600/10 border-amber-600/30 text-amber-400',
    rose: 'from-rose-500/20 to-rose-600/10 border-rose-600/30 text-rose-400',
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-600/30 text-blue-400',
    emerald: 'from-emerald-500/20 to-emerald-600/10 border-emerald-600/30 text-emerald-400',
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-6`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-${color}-500/20`}>
          {icon}
        </div>
      </div>
      <p className="text-amber-200 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-amber-50 mb-2">{value}</p>
      <p className="text-xs text-amber-300">{trend}</p>
    </div>
  );
}

function ActivityItem({ action, item, time, type }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg bg-amber-900/20 border border-amber-700/30">
      <div className={`w-2 h-2 rounded-full ${
        type === 'add' ? 'bg-green-400' :
        type === 'bid' ? 'bg-blue-400' :
        'bg-amber-400'
      }`}></div>
      <div className="flex-1 min-w-0">
        <p className="text-amber-100 text-sm">
          <span className="font-medium">{action}</span> - {item}
        </p>
        <p className="text-amber-300 text-xs mt-1">{time}</p>
      </div>
    </div>
  );
}

function ActionButton({ href, icon, label, description }) {
  return (
    <Link
      href={href}
      className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-lg p-4 hover:bg-amber-900/40 transition group"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-lg bg-amber-600/20 text-amber-400 group-hover:bg-amber-600/30 transition">
          {icon}
        </div>
        <h3 className="font-semibold text-amber-50 group-hover:text-amber-100 transition">
          {label}
        </h3>
      </div>
      <p className="text-amber-300/70 text-sm">{description}</p>
    </Link>
  );
}
