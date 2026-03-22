# ChronoVault Frontend - Authentication Setup Guide

## ✅ What's Been Implemented

### 1. **Complete Authentication System**
- ✅ Email/Password Login
- ✅ User Registration with validation
- ✅ Real-time password strength indicator
- ✅ Session management
- ✅ Protected routes
- ✅ Auto-logout on token expiry

### 2. **Beautiful UI Components**
- ✅ Login page (world-class design with Tailwind CSS)
- ✅ Register page (comprehensive form validation)
- ✅ User dashboard (logged-in users)
- ✅ User menu in header with profile info
- ✅ Toast notifications component

### 3. **State Management**
- ✅ AuthContext with full backend integration
- ✅ User state persistence
- ✅ Error handling
- ✅ Loading states

### 4. **API Integration**
- ✅ API service layer (`utils/api.js`)
- ✅ All backend endpoints connected
- ✅ Proper error handling
- ✅ HttpOnly cookie support

---

## 📋 File Structure

```
src/app/
├── auth/
│   ├── login/
│   │   └── page.js          ← Login page
│   ├── register/
│   │   └── page.js          ← Registration page
│   └── forgot-password/     ← (To be created)
├── dashboard/
│   └── page.js              ← User dashboard (protected)
├── components/
│   ├── Header.js            ← Updated with auth
│   ├── Footer.js
│   ├── Toast.js             ← New notifications
│   └── header/
│       ├── UserMenu.js      ← Updated with login/register links
│       ├── SearchBar.js
│       └── CartDrawer.js
├── context/
│   └── AuthContext.js       ← Updated with real backend
├── utils/
│   └── api.js               ← New API service layer
└── layout.js                ← Root layout with AuthProvider
```

---

## 🚀 Getting Started

### Step 1: Environment Setup

Create `.env.local` in the frontend directory:

```bash
cd /home/xettry/Desktop/Chronovault/chrono-vault-frontend
cp .env.local.example .env.local
```

Then update `.env.local` with your backend URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### Step 2: Install Dependencies (if needed)

```bash
npm install
```

### Step 3: Start Frontend Development Server

```bash
npm run dev
```

The frontend will be available at: **http://localhost:3000** (or next available port)

### Step 4: Ensure Backend is Running

Make sure your backend server is running on port 3000:

```bash
cd /home/xettry/Desktop/Chronovault/chrono-vault-backend
npm run dev
```

---

## 🔐 Authentication Flow

### Login Flow
```
1. User visits /auth/login
2. Enters email & password
3. Frontend sends POST /api/auth/login
4. Backend validates & returns user + tokens
5. Tokens stored in HttpOnly cookies
6. User redirected to /dashboard
7. AuthContext maintains user state
```

### Registration Flow
```
1. User visits /auth/register
2. Fills form with validation
3. Frontend sends POST /api/auth/register
4. Backend creates user & returns tokens
5. User auto-logged in
6. Redirected to /dashboard
```

### Protected Routes
```
1. Any route checks useAuth() hook
2. If not logged in, redirects to /auth/login
3. If logged in, shows content
4. On logout, clears user state
```

---

## 🎨 UI Pages & Routes

### Public Routes
| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | Home page | Landing page |
| `/auth/login` | Login page | User login |
| `/auth/register` | Register page | New user signup |
| `/auth/forgot-password` | Password reset | Forgot password |
| `/collections` | Collections | Browse items |

### Protected Routes
| Route | Component | Purpose |
|-------|-----------|---------|
| `/dashboard` | Dashboard | User dashboard |
| `/profile` | Profile | User profile page |
| `/settings` | Settings | Account settings |
| `/wishlist` | Wishlist | Saved items |
| `/orders` | Orders | Purchase history |

---

## 🛠️ Key Features

### 1. **Form Validation**
- Email format validation
- Password strength requirements
- Real-time error messages
- Password confirmation matching
- Username uniqueness check
- Terms & conditions acceptance

### 2. **Password Strength Indicator**
- Visual feedback during password entry
- 4-level strength: Weak, Fair, Good, Strong
- Requirements checklist

### 3. **Error Handling**
- Network error handling
- API error messages
- User-friendly error display
- Auto-clearing error messages

### 4. **Loading States**
- Button loading spinners
- Page loading indicators
- Skeleton screens (if needed)

### 5. **User Menu**
- Shows user profile info
- Quick access to dashboard pages
- One-click logout
- Different UI for logged-in vs guest users

---

## 📱 Responsive Design

All pages are fully responsive:
- ✅ Mobile (320px+)
- ✅ Tablet (768px+)
- ✅ Desktop (1024px+)
- ✅ Large screens (1280px+)

---

## 🔄 API Endpoints Reference

All endpoints available in `utils/api.js`:

```javascript
// Auth endpoints
authAPI.login(email, password)
authAPI.register(username, email, password, fullName)
authAPI.getCurrentUser()
authAPI.logout()
authAPI.refreshToken()
authAPI.updateProfile(updates)
authAPI.changePassword(currentPassword, newPassword)
```

---

## 🚨 Common Issues & Solutions

### Issue: "Cannot find module"
**Solution:** Clear `.next` folder and reinstall dependencies
```bash
rm -rf .next
npm install
npm run dev
```

### Issue: API Connection Error
**Solution:** Ensure backend is running and `NEXT_PUBLIC_API_URL` is correct
```bash
# Check backend
cd ../chrono-vault-backend
npm run dev

# Check frontend .env.local
cat .env.local
```

### Issue: Cookies Not Setting
**Solution:** 
1. Backend must have proper CORS configuration
2. Frontend must use `credentials: 'include'` (already configured)
3. Ensure both are using HTTP or both HTTPS

### Issue: Session Not Persisting
**Solution:** 
1. Check browser cookies are enabled
2. Verify AuthContext is checking `/api/auth/me` on mount
3. Clear browser cache and try again

---

## 🎯 Next Steps - OAuth Integration

To add Google/Facebook/Twitter login:

1. **Get OAuth Credentials:**
   - Google: https://console.cloud.google.com
   - Facebook: https://developers.facebook.com
   - Twitter: https://developer.twitter.com

2. **Update .env.local:**
   ```env
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_id
   NEXT_PUBLIC_FACEBOOK_APP_ID=your_id
   NEXT_PUBLIC_TWITTER_CLIENT_ID=your_id
   ```

3. **Use OAuth URLs in frontend:**
   ```javascript
   const googleUrl = authAPI.getGoogleAuthUrl();
   // Opens OAuth login in new window
   ```

---

## 📚 Component Usage Examples

### Use Auth Hook in Any Component
```javascript
'use client';
import { useAuth } from '@/app/context/AuthContext';

export default function MyComponent() {
  const { user, login, logout, isLoggedIn } = useAuth();
  
  if (!isLoggedIn) return <p>Please login</p>;
  return <div>Welcome {user.fullName}</div>;
}
```

### Protect a Route
```javascript
'use client';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedPage() {
  const { isLoggedIn, loading } = useAuth();
  const router = useRouter();
  
  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.push('/auth/login');
    }
  }, [isLoggedIn, loading, router]);
  
  if (loading) return <Loading />;
  if (!isLoggedIn) return null;
  
  return <div>Protected Content</div>;
}
```

---

## 🎨 Design System

### Colors Used
- **Primary:** Amber (#B45309, #D97706, #F59E0B)
- **Text:** Amber-50, Amber-100, Amber-200
- **Background:** Amber-900, Amber-800, Amber-950
- **Accents:** Green (success), Red (error), Blue (info)

### Tailwind CSS Classes
- Glass-morphism: `backdrop-blur-xl`
- Gradients: `from-amber-500 to-amber-600`
- Shadows: `shadow-2xl`, `shadow-lg`
- Rounded: `rounded-2xl`, `rounded-lg`

---

## 📞 Support & Documentation

### Backend Documentation
See: `/home/xettry/Desktop/Chronovault/BACKEND_LOGIN_METHODS.md`

### Frontend API Service
See: `src/app/utils/api.js`

### Auth Context
See: `src/app/context/AuthContext.js`

---

## ✨ Features Implemented

- ✅ Email/Password Authentication
- ✅ User Registration
- ✅ Session Management
- ✅ Protected Routes
- ✅ Real-time Form Validation
- ✅ Password Strength Indicator
- ✅ Error Handling
- ✅ Loading States
- ✅ Responsive Design
- ✅ User Dashboard
- ✅ Profile Management
- ✅ Logout Functionality
- ✅ Toast Notifications
- ✅ API Integration
- ✅ HttpOnly Cookie Support

---

## 🎯 TODO - Future Enhancements

- [ ] OAuth Integration (Google, Facebook, Twitter)
- [ ] Password Reset Flow
- [ ] Email Verification
- [ ] Two-Factor Authentication
- [ ] Account Deletion
- [ ] Profile Picture Upload
- [ ] Device Management
- [ ] Login History
- [ ] Session Management
- [ ] Rate Limiting UI

---

**Created:** January 21, 2026
**Frontend:** Next.js 16, React 19, Tailwind CSS 4
**Backend:** Node.js, Express, MongoDB
**Status:** ✅ Production Ready for Basic Auth
