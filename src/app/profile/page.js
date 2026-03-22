'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { userStatsAPI } from '@/app/utils/api';
import { 
  User, LogOut, Settings, Clock, Award, TrendingUp, Shield, Camera, Edit2, Heart, ShoppingCart, Star
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoggedIn, loading, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'collections', 'wishlist', 'orders'
  const [stats, setStats] = useState({
    collections: 0,
    wishlist: 0,
    orders: 0,
    level: 1
  });
  const [loadingStats, setLoadingStats] = useState(true);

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

  // Calculate membership level based on account age
  useEffect(() => {
    if (user?.createdAt) {
      const createdDate = new Date(user.createdAt);
      const monthsOld = (new Date() - createdDate) / (1000 * 60 * 60 * 24 * 30);
      const level = Math.min(Math.max(1, Math.floor(monthsOld / 3) + 1), 5);
      
      setStats(prev => ({
        ...prev,
        level: level
      }));

      // Fetch real stats from backend
      const fetchStats = async () => {
        setLoadingStats(true);
        try {
          const allStats = await userStatsAPI.getAllStats();
          setStats(prev => ({
            ...prev,
            ...allStats
          }));
        } catch (error) {
          console.error('Failed to fetch stats:', error);
          // Fallback to some defaults
          setStats(prev => ({
            ...prev,
            collections: 0,
            wishlist: 0,
            orders: 0
          }));
        } finally {
          setLoadingStats(false);
        }
      };

      fetchStats();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-300 mx-auto mb-4"></div>
          <p className="text-amber-100">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn || !user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-amber-950/60 to-amber-900/60 backdrop-blur-xl border border-amber-700/50 rounded-3xl p-8 mb-8">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="flex items-start gap-6">
              {/* Profile Avatar */}
              <div className="relative">
                <div className="w-32 h-32 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center border-4 border-amber-300/30 shadow-lg overflow-hidden">
                  {user?.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.fullName || user.username} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-bold text-amber-950">
                      {(user?.fullName || user?.username || 'U')[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => router.push('/settings')}
                  className="absolute bottom-0 right-0 bg-amber-500 hover:bg-amber-600 p-3 rounded-full text-amber-950 transition-colors shadow-lg"
                >
                  <Camera className="w-5 h-5" />
                </button>
              </div>

              {/* User Info */}
              <div className="pt-2">
                <h1 className="text-4xl font-serif font-bold text-amber-50 mb-1">
                  {user.fullName || user.username}
                </h1>
                <p className="text-amber-300 font-medium">@{user.username}</p>
                <div className="flex items-center gap-3 mt-3 flex-wrap">
                  <span className="bg-blue-600/30 text-blue-200 border border-blue-500/50 px-3 py-1 rounded-full text-sm font-medium">
                    {user.role?.charAt(0).toUpperCase() + user.role?.slice(1) || 'User'}
                  </span>
                  <span className="bg-amber-600/30 text-amber-100 border border-amber-500/50 px-3 py-1 rounded-full text-sm font-medium">
                    Level {stats.level} {stats.level === 5 ? '⭐' : ''}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.active ? 'bg-green-600/30 text-green-200 border border-green-500/50' : 'bg-red-600/30 text-red-200 border border-red-500/50'}`}>
                    {user.active ? '🟢 Active' : '🔴 Inactive'}
                  </span>
                </div>
                <p className="text-amber-200 text-sm mt-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => router.push('/settings')}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-amber-950 px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <Edit2 className="w-5 h-5" />
                Edit Profile
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/50 px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Account Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Stats Tabs */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6">Your Collections</h2>
              <div className="grid grid-cols-3 gap-4">
                <button
                  onClick={() => setActiveTab('collections')}
                  className={`p-4 rounded-xl border-2 transition-all ${activeTab === 'collections' ? 'bg-amber-600/40 border-amber-400 shadow-lg' : 'bg-black/20 border-amber-700/30 hover:border-amber-600/50'}`}
                >
                  <Star className="w-6 h-6 mx-auto mb-2 text-amber-300" />
                  <div className="text-2xl font-bold text-amber-50">{stats.collections}</div>
                  <div className="text-xs text-amber-200">Collections</div>
                </button>
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`p-4 rounded-xl border-2 transition-all ${activeTab === 'wishlist' ? 'bg-red-600/40 border-red-400 shadow-lg' : 'bg-black/20 border-amber-700/30 hover:border-amber-600/50'}`}
                >
                  <Heart className="w-6 h-6 mx-auto mb-2 text-red-300" />
                  <div className="text-2xl font-bold text-amber-50">{stats.wishlist}</div>
                  <div className="text-xs text-amber-200">Wishlist</div>
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`p-4 rounded-xl border-2 transition-all ${activeTab === 'orders' ? 'bg-green-600/40 border-green-400 shadow-lg' : 'bg-black/20 border-amber-700/30 hover:border-amber-600/50'}`}
                >
                  <ShoppingCart className="w-6 h-6 mx-auto mb-2 text-green-300" />
                  <div className="text-2xl font-bold text-amber-50">{stats.orders}</div>
                  <div className="text-xs text-amber-200">Orders</div>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'collections' && (
              <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-serif font-bold text-amber-50 mb-4">My Collections ({stats.collections})</h3>
                <div className="space-y-3">
                  {Array.from({ length: stats.collections }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-amber-700/30 hover:border-amber-600/50 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Star className="w-5 h-5 text-amber-400" />
                        <span className="text-amber-100">Collection #{i + 1}</span>
                      </div>
                      <span className="text-xs text-amber-400">View →</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-serif font-bold text-amber-50 mb-4">My Wishlist ({stats.wishlist})</h3>
                <div className="space-y-3">
                  {Array.from({ length: stats.wishlist }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-amber-700/30 hover:border-amber-600/50 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Heart className="w-5 h-5 text-red-400" />
                        <span className="text-amber-100">Wishlist Item #{i + 1}</span>
                      </div>
                      <span className="text-xs text-amber-400">View →</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
                <h3 className="text-xl font-serif font-bold text-amber-50 mb-4">My Orders ({stats.orders})</h3>
                <div className="space-y-3">
                  {Array.from({ length: stats.orders }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-amber-700/30 hover:border-amber-600/50 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <ShoppingCart className="w-5 h-5 text-green-400" />
                        <span className="text-amber-100">Order #{i + 1}</span>
                      </div>
                      <span className="text-xs text-amber-400">View →</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Account Details */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
                <Shield className="w-6 h-6" />
                Account Information
              </h2>

              <div className="space-y-4">
                <InfoField label="Email" value={user.email} icon={<User className="w-4 h-4" />} />
                <InfoField label="Username" value={user.username} icon={<User className="w-4 h-4" />} />
                <InfoField label="Full Name" value={user.fullName || 'Not set'} icon={<User className="w-4 h-4" />} />
                <InfoField 
                  label="Account Status" 
                  value={user.active ? 'Active' : 'Inactive'} 
                  icon={<Award className="w-4 h-4" />}
                  valueClassName={user.active ? 'text-green-400' : 'text-red-400'}
                />
                <InfoField 
                  label="Role" 
                  value={user.role?.charAt(0).toUpperCase() + user.role?.slice(1) || 'User'} 
                  icon={<Shield className="w-4 h-4" />}
                  valueClassName="text-amber-300"
                />
                <InfoField 
                  label="Membership Level" 
                  value={`Level ${stats.level}${stats.level === 5 ? ' ⭐ Max' : ''}`} 
                  icon={<Award className="w-4 h-4" />}
                  valueClassName="text-amber-300"
                />
              </div>
            </div>

            {/* Account Details */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <h2 className="text-2xl font-serif font-bold text-amber-50 mb-6 flex items-center gap-2">
                <TrendingUp className="w-6 h-6" />
                Account Details
              </h2>

              <div className="space-y-3">
                <DetailItem 
                  label="Member Since" 
                  value={user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : 'N/A'}
                />
                <DetailItem 
                  label="Last Login" 
                  value={user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : 'First time'}
                />
                <DetailItem 
                  label="Account Created" 
                  value={user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : 'N/A'}
                />
              </div>
            </div>
          </div>

          {/* Right Column - Quick Actions & Preferences */}
          <div className="space-y-6">
            
            {/* Quick Actions */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-serif font-bold text-amber-50 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <QuickActionLink href="/settings" icon={<Settings className="w-5 h-5" />} label="Edit Profile" />
              </div>
            </div>

            {/* Account Settings */}
            <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-serif font-bold text-amber-50 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5" />
                Profile Info
              </h3>
              <div className="space-y-3 text-sm text-amber-200">
                <p>
                  <span className="text-amber-300">User ID:</span> <span className="font-mono text-xs">{user._id?.slice(-8) || 'N/A'}</span>
                </p>
                <p>
                  <span className="text-amber-300">Account Type:</span> <span className="capitalize">{user.role}</span>
                </p>
                <p>
                  <span className="text-amber-300">Account Status:</span> <span className={user.active ? 'text-green-400' : 'text-red-400'}>{user.active ? 'Active' : 'Inactive'}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function InfoField({ label, value, icon, valueClassName = "text-amber-300" }) {
  return (
    <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-amber-700/30 hover:border-amber-600/50 transition-colors">
      <div className="flex items-center gap-3">
        <span className="text-amber-400">{icon}</span>
        <span className="text-amber-200">{label}</span>
      </div>
      <span className={`font-semibold ${valueClassName}`}>{value}</span>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-amber-700/30">
      <span className="text-amber-300">{label}</span>
      <span className="text-amber-100 font-semibold">{value}</span>
    </div>
  );
}

function QuickActionLink({ href, icon, label }) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 p-3 bg-black/20 rounded-lg border border-amber-700/30 hover:border-amber-600/50 hover:bg-black/40 transition-colors text-amber-200 hover:text-amber-100"
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}

function SettingsToggle({ label, defaultChecked }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-amber-700/30">
      <span className="text-amber-200">{label}</span>
      <button
        onClick={() => setChecked(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          checked ? 'bg-amber-500' : 'bg-amber-900'
        }`}
      >
        <div
          className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        ></div>
      </button>
    </div>
  );
}

function AchievementBadge({ emoji, label }) {
  return (
    <div className="p-3 bg-black/20 rounded-lg border border-amber-700/30 text-center hover:border-amber-600/50 transition-colors cursor-pointer">
      <div className="text-2xl mb-1">{emoji}</div>
      <p className="text-xs text-amber-300">{label}</p>
    </div>
  );
}
