# Profile Page - Component Reference

## Overview
The profile page (`src/app/profile/page.js`) is a comprehensive user profile dashboard that displays user information, activity, and provides quick actions.

## Main Components

### Page Structure
```
ProfilePage (Main Container)
├── Profile Header Section
│   ├── Avatar with upload button
│   ├── User info (name, username, member date)
│   └── Action buttons (Edit Profile, Logout)
├── Main Content Grid (2 columns on desktop)
│   ├── Left Column (2/3 width)
│   │   ├── Account Information
│   │   ├── Activity Statistics
│   │   └── Recent Activity
│   └── Right Column (1/3 width)
│       ├── Quick Actions
│       ├── Settings
│       └── Achievements
└── Loading state (spinner)
```

## Reusable Components

### InfoField
**Props:**
- `label` (string): Field label
- `value` (string): Field value to display
- `icon` (ReactNode): Icon component
- `valueClassName` (string): CSS class for value styling (default: "text-amber-300")

**Usage:**
```jsx
<InfoField 
  label="Email" 
  value={user.email} 
  icon={<User className="w-4 h-4" />} 
/>
```

### StatBox
**Props:**
- `number` (string/number): Main stat number
- `label` (string): Stat label
- `icon` (ReactNode): Icon component

**Usage:**
```jsx
<StatBox 
  number="12" 
  label="Collections" 
  icon={<Heart className="w-5 h-5 text-rose-400" />} 
/>
```

### ActivityItem
**Props:**
- `timestamp` (string): Time when activity occurred
- `action` (string): Description of the action

**Usage:**
```jsx
<ActivityItem 
  timestamp="2 hours ago" 
  action="Added item to wishlist" 
/>
```

### QuickActionLink
**Props:**
- `href` (string): Link destination
- `icon` (ReactNode): Icon component
- `label` (string): Link text

**Usage:**
```jsx
<QuickActionLink 
  href="/wishlist" 
  icon={<Heart className="w-5 h-5" />} 
  label="View Wishlist" 
/>
```

### SettingsToggle
**Props:**
- `label` (string): Setting description
- `defaultChecked` (boolean): Initial toggle state

**Usage:**
```jsx
<SettingsToggle 
  label="Email Notifications" 
  defaultChecked 
/>
```

### AchievementBadge
**Props:**
- `emoji` (string): Emoji to display
- `label` (string): Achievement name

**Usage:**
```jsx
<AchievementBadge 
  emoji="🎯" 
  label="First Purchase" 
/>
```

## State Management

### Local State
```javascript
const [isEditing, setIsEditing] = useState(false);
const [editData, setEditData] = useState({});
```

### Auth Context
```javascript
const { user, isLoggedIn, loading, logout } = useAuth();
```

## Authentication & Authorization

### Redirects
1. **Not logged in** → Redirects to `/auth/login`
2. **Admin/Moderator** → Redirects to `/dashboard`
3. **Regular user** → Allowed on `/profile`

### Loading State
Shows spinner while checking authentication status

## Styling System

### Color Palette
```
Primary: amber-50, amber-100, amber-200, amber-300, amber-400, amber-500, amber-600
Background: amber-900, amber-800, amber-950
Accents: rose-400, blue-400, green-400
Status: green-400 (active), red-300 (danger)
```

### Layout Classes
- `min-h-screen`: Full height pages
- `max-w-4xl`: Content max width
- `grid grid-cols-1 lg:grid-cols-3`: Responsive grid
- `gap-6 / gap-4 / gap-2`: Spacing between elements
- `rounded-3xl / rounded-2xl / rounded-lg`: Border radius

### Common Pattern (Card)
```jsx
<div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
  {content}
</div>
```

## Key Features

### 1. Profile Avatar
- Gradient background (amber-400 to amber-600)
- User icon when no image
- Camera button for upload
- Border with semi-transparent frame

### 2. Account Info Section
- Shield icon
- Shows: email, username, account status
- Info fields with icons
- Hover effects on field backgrounds

### 3. Activity Stats
- Three stat boxes
- Icons with colors (rose for heart, blue for trending)
- Number and label display
- Hover effects

### 4. Recent Activity
- Timeline style dots
- Timestamp for each item
- Activity description
- Scrollable if many items

### 5. Quick Actions
- 4 action links
- Icon + label format
- Hover states
- Extensible for more actions

### 6. Settings Panel
- Toggle switches
- Clean on/off state
- Visual feedback
- Animated toggle

### 7. Achievements
- 2x2 grid
- Emoji badges
- Extensible system
- Hover effects

## Data Flow

```
useAuth() → Get user data
  ↓
Check isLoggedIn & user.role
  ↓
If not logged in → redirect to /auth/login
If admin/mod → redirect to /dashboard
  ↓
Render Profile Page
  ↓
Display user.fullName, user.username, user.email, etc.
  ↓
User can logout or edit profile
```

## Future Enhancements

### API Integration Needed
```javascript
// Fetch real user statistics
const [stats, setStats] = useState(null);
useEffect(() => {
  const fetchStats = async () => {
    const response = await apiService.getUserStats();
    setStats(response);
  };
  fetchStats();
}, [user.id]);
```

### Features to Add
1. Profile picture upload
2. Edit profile modal
3. Connect real activity feed
4. Real achievement system
5. Settings persistence to backend
6. Notification center
7. Referral program link
8. Account preferences

### Potential Issues
- Stats are hardcoded (12, 8, 5)
- Activities are mock data
- Achievements are static
- Settings don't persist
- Edit profile not implemented
- Camera button doesn't upload

## Performance Considerations

- Light use of animations (smooth transitions)
- Backdrop blur for visual polish
- Responsive grid layout
- Gradient backgrounds (CSS, not images)
- Minimal re-renders with proper useEffect dependencies

## Accessibility
- Proper heading hierarchy (h1, h2, h3)
- Color contrast (amber text on dark background)
- Icon + text labels throughout
- Alt text would be added for images
- Keyboard navigation supported

## Testing Paths

### Happy Path
1. User logs in → redirected to /profile
2. View profile information
3. Click quick action → navigates (or logs action)
4. Toggle settings → state updates
5. Click logout → redirected to login

### Error Cases
1. Access /profile while not logged in → redirected to login
2. Admin accesses /profile → redirected to dashboard
3. Missing user data → fallback to defaults

### Edge Cases
1. Very long names
2. No recent activity
3. No achievements
4. Network errors during logout
