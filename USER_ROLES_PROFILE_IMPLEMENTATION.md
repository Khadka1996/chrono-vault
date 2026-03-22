# User Roles & Navigation Structure

## Overview
The ChronoVault frontend now implements role-based routing and user pages:
- **Admins & Moderators**: Access `/dashboard` (admin panel)
- **Regular Users**: Access `/profile` (personal profile page)

## Architecture Changes

### 1. Protected Route Middleware
**File**: `src/app/middleware/protectedRoute.js`
- HOC for protecting routes based on authentication and roles
- Redirects unauthenticated users to `/auth/login`
- Redirects users to appropriate page based on role

### 2. Profile Page (NEW)
**File**: `src/app/profile/page.js`
- Beautiful user profile dashboard for regular users
- Features:
  - Profile avatar with upload capability
  - Account information display
  - Activity statistics (collections, wishlist, orders)
  - Recent activity timeline
  - Quick action links
  - Settings and preferences
  - Achievements/badges system
- Automatically redirects admins/mods to `/dashboard`
- Requires authentication

### 3. Dashboard Page (Updated)
**File**: `src/app/dashboard/page.js`
- Updated to check user role and redirect regular users to `/profile`
- Only accessible to admin and moderator roles
- Shows admin-specific controls and analytics

### 4. Authentication Flows (Updated)

#### Login Page
**File**: `src/app/auth/login/page.js`
- After successful login, checks user role from response
- **Admin/Moderator** → Redirects to `/dashboard`
- **Regular User** → Redirects to `/profile`
- On page load, redirects already-logged-in users appropriately based on role

#### Register Page
**File**: `src/app/auth/register/page.js`
- New users are created with `role: 'user'` (default)
- After registration, redirects to `/profile`
- If already logged in, redirects based on current role

### 5. Navigation Updates
**File**: `src/app/components/header/UserMenu.js`
- Already includes `/profile` link
- Works for all authenticated users
- Menu items available based on user context

## Environment Configuration
**File**: `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## API Service
**File**: `src/app/utils/api.js`
- Updated to use correct backend port (5000)
- All auth endpoints configured correctly
- Credentials included for cookie-based auth

## Role-Based Access Control Flow

```
User Login/Register
    ↓
Authentication
    ↓
Check User Role
    ├─ Admin/Moderator → /dashboard
    └─ User (default) → /profile
```

## User Profile Features

### Account Information Section
- Email display
- Username
- Account status indicator
- Member since date

### Activity Statistics
- Collections count
- Wishlist items count
- Orders count
- Dynamic stat boxes with icons

### Recent Activity
- Timeline of user actions
- Timestamps
- Activity descriptions
- Visual indicators

### Quick Actions
- View Wishlist
- My Collections
- Messages
- Referrals

### Settings
- Email Notifications toggle
- Auction Reminders toggle
- Profile Visibility toggle

### Achievements
- 4 achievement badges
- Extensible system for future badges
- Emoji-based visual representation

## Styling
- Consistent with ChronoVault amber/gold theme
- Gradient backgrounds (from-amber-900 to amber-950)
- Amber border accents
- Smooth transitions and hover effects
- Responsive grid layout (mobile-first)
- Rounded corners (xl/2xl) and backdrop blur

## Testing Checklist

- [ ] User registers → redirects to `/profile`
- [ ] Admin logs in → redirects to `/dashboard`
- [ ] Moderator logs in → redirects to `/dashboard`
- [ ] Regular user logs in → redirects to `/profile`
- [ ] Direct access to `/profile` by regular user → allowed
- [ ] Direct access to `/profile` by admin → redirects to `/dashboard`
- [ ] Direct access to `/dashboard` by regular user → redirects to `/profile`
- [ ] Direct access to `/dashboard` by admin → allowed
- [ ] Logout from profile → back to login
- [ ] Profile page shows correct user info
- [ ] All quick action links work

## Future Enhancements
- Integrate real statistics from backend API
- Add profile picture upload functionality
- Connect achievement system to actual user milestones
- Add more activity types and filtering
- Create admin dashboard analytics
- Add notification center
- Implement settings persistence
