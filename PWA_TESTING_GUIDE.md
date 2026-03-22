# PWA Testing Guide - ChronoVault

## Prerequisites

```bash
# Make sure you're in the client directory
cd /home/xettry/Desktop/CoinCollection/client

# Install dependencies
npm install

# Add icons to /public (see PWA_ICONS_GUIDE.md)
# For now, you can test without icons
```

---

## Local Testing

### 1. Development Build & Run

```bash
# Terminal 1: Start dev server
npm run dev

# Browser: Open http://localhost:3000
```

**What to look for:**
- No build errors in terminal
- No console errors in DevTools
- Header and navbar render correctly
- PWA Install Prompt appears on mobile-sized window

---

### 2. Production Build & Test

```bash
# Build for production
npm run build

# Start production server
npm start

# Browser: Open http://localhost:3000
```

**Should see:**
- Service Worker registered in DevTools → Application → Service Workers
- Manifest loaded in DevTools → Application → Manifest
- No errors in Console

---

## Chrome DevTools Testing

### Open DevTools (F12 or Cmd+Option+I)

#### Check Service Worker Status:
1. Go to **Application** tab
2. Click **Service Workers** (left sidebar)
3. Should show status: **activated and running**
4. Check **Bypass for network** and **Update on reload** for testing

#### Check Manifest:
1. Go to **Application** tab
2. Click **Manifest** (left sidebar)
3. Verify:
   - `name`, `short_name`, `start_url` are present
   - `display: "standalone"`
   - `icons` array has URLs

#### Check Cache:
1. Go to **Application** tab
2. Click **Cache Storage** (left sidebar)
3. Should see caches: `pages-cache`, `images-cache`, `assets-cache`, etc.
4. Expand each to see cached resources

#### Check Storage:
1. Go to **Application** tab
2. Click **Local Storage** → `http://localhost:3000`
3. Check for any PWA-related keys

---

## Testing Install Prompt

### On Desktop (Chrome)

1. **Open DevTools** (F12)
2. Go to **Device Toolbar** (Ctrl+Shift+M or Cmd+Shift+M)
3. Select device: **iPhone 12** or **Galaxy S21**
4. Set orientation: **Portrait**
5. Refresh page (Cmd+R)

**Expected behavior:**
- Install prompt appears at bottom of screen
- Shows "Install ChronoVault" button
- Click "Install Now" button
- App installs in your "Apps" folder
- You can launch it from there

### On Physical Android Device

1. **Enable USB Debugging:**
   - Go to Settings → Developer options → USB Debugging
   - Connect to computer via USB cable

2. **Chrome Remote Debugging:**
   ```bash
   # In Chrome on desktop
   # Go to chrome://inspect/#devices
   # Select your device
   ```

3. **Open Chrome on Android:**
   - Navigate to `http://192.168.x.x:3000` (your computer's IP)
   - Wait for install prompt
   - Tap "Install Now"
   - App appears on home screen

### On Physical iPhone

1. **Open Safari on iPhone**
2. Navigate to your app URL
3. Tap **Share button** (bottom middle)
4. Scroll down, tap **Add to Home Screen**
5. Tap **Add** in top-right
6. App icon appears on home screen

---

## Testing Offline Functionality

### Simulate Offline Mode (Chrome)

1. Open DevTools (F12)
2. Go to **Network** tab
3. Check **Offline** checkbox
4. Refresh page (Cmd+R)

**Expected:**
- If page was previously loaded, it should display from cache
- Recently visited pages should work
- New network requests should fail gracefully
- Offline page may appear for new routes

### Test Service Worker Offline Handling

1. Load a page (e.g., `/browse`)
2. Enable **Offline** mode in DevTools Network tab
3. Refresh page
4. Should see cached version

### Test Image Caching

1. Open **Network** tab
2. Visit a page with images
3. Enable **Offline** mode
4. Reload
5. Images should load from cache

---

## Testing Cache Strategies

### Test NetworkFirst (Pages)

```javascript
// In DevTools Console:
// 1. Load a page while online
// 2. Go offline
// 3. Refresh → Should show cached version
// 4. Go online, modify page
// 5. Reload → Should show cached, then update in background
```

### Test CacheFirst (Images)

```javascript
// 1. Load image while online (cached)
// 2. Go offline, refresh
// 3. Image should display from cache
// 4. Try loading new image → Should fail gracefully
```

### Test StaleWhileRevalidate (CSS/JS)

```javascript
// 1. Load CSS/JS (cached)
// 2. Modify and redeploy
// 3. Next load uses cache immediately
// 4. Updates in background for next visit
```

---

## Testing Install Persistence

### After Installing on Desktop

1. Close the app window
2. Open **Chrome App Launcher** (Chrome menu → "Apps")
3. ChronoVault app should appear
4. Click to launch

### After Installing on Mobile

1. Close the app
2. Go to home screen
3. Tap the ChronoVault icon
4. App should launch in full-screen mode (no URL bar)

---

## Testing Notifications

### Enable Notifications (Chrome)

1. After app installs, Chrome may ask for notification permission
2. Click **Allow**
3. Test by going back to app DevTools:

```javascript
// In DevTools Console:
navigator.serviceWorker.ready.then(reg => {
  reg.showNotification('Test Notification', {
    body: 'This is a test push notification',
    icon: '/icon-192.png'
  });
});
```

---

## Testing on Android Emulator

### Setup Android Studio Emulator

```bash
# If you have Android Studio installed
# Open Android Studio → More Tools → Device Manager
# Create or start an emulator

# Get emulator IP
adb devices
adb -s <device_id> shell ip addr show wlan0
```

### Access Your App from Emulator

```bash
# Get your computer's local IP
ipconfig getifaddr en0  # macOS
hostname -I             # Linux

# In emulator Chrome: http://<your-ip>:3000
```

---

## Testing Connection Detection

### Simulate 3G/LTE Connection

1. Open DevTools → **Network** tab
2. Click dropdown (default: "No throttling")
3. Select **Slow 3G** or **Fast 3G**
4. Reload page
5. Check responsive design

### Check Connection Type (DevTools Console)

```javascript
if ('connection' in navigator) {
  const conn = navigator.connection;
  console.log('Connection type:', conn.effectiveType); // 4g, 3g, 2g, slow-2g
  console.log('Downlink:', conn.downlink, 'Mbps');
  console.log('RTT:', conn.rtt, 'ms');
}
```

---

## Lighthouse PWA Audit

### Run Lighthouse in Chrome

1. Open DevTools (F12)
2. Go to **Lighthouse** tab
3. Click **Analyze page load**
4. Select **PWA** category
5. Review results

**You should see:**
- ✅ Installable
- ✅ Has service worker
- ✅ Has valid manifest
- ✅ Offline support

### Fix Common Issues

| Issue | Fix |
|-------|-----|
| "Not installable" | Ensure manifest has `display: "standalone"`, `start_url`, `name`, and valid icons |
| "No service worker" | Check DevTools → Application → Service Workers |
| "Not HTTPS" | Localhost is exempt, but production must be HTTPS |
| "Icons too small" | Provide 192x192 and 512x512 minimum |

---

## Testing on Real Devices

### iOS (iPhone/iPad)

```bash
# 1. Connect iPhone to Mac
# 2. Open Safari on iPhone
# 3. Navigate to your app URL (via local IP or ngrok)
# 4. Tap Share → Add to Home Screen
# 5. Verify it works offline
```

### Android (Google Play Store Future)

```bash
# For production deployment:
# 1. Generate signed APK from PWA
# 2. Use https://www.pwabuilder.com/ to package
# 3. Upload to Google Play Store
# 4. Users can install like regular app
```

---

## Common Testing Issues & Solutions

### Issue: Service Worker Not Registering

```bash
# Check console for errors
# Make sure:
# 1. src/app/sw.js exists
# 2. public/sw.js was generated (after npm run build)
# 3. No CORS errors in DevTools
```

### Issue: Manifest Not Found

```bash
# Check:
# 1. src/app/manifest.js exists and exports correctly
# 2. Build completed successfully
# 3. DevTools → Network tab → search "manifest"
```

### Issue: Icons Not Showing

```bash
# In public folder, verify:
ls -la public/icon-*.png
ls -la public/favicon.ico

# If missing, generate using PWA_ICONS_GUIDE.md
```

### Issue: Offline Page Not Working

```bash
# Check:
# 1. src/app/offline/page.js exists
# 2. Service worker is configured with fallback
# 3. Try disabling cache in DevTools Network tab
```

---

## Production Testing Checklist

- [ ] `npm run build` completes without errors
- [ ] `npm start` runs without errors
- [ ] Service Worker registers in DevTools
- [ ] Manifest loads and is valid
- [ ] Install prompt shows on mobile-sized window
- [ ] App installs successfully
- [ ] Offline mode displays cached content
- [ ] Images load from cache when offline
- [ ] Lighthouse PWA score ≥ 90
- [ ] All icons present in `/public`
- [ ] No console errors in DevTools
- [ ] Responsive design works on mobile
- [ ] Header/navbar displays correctly

---

## Debugging Tips

### View Service Worker Logs

```javascript
// In sw.js or DevTools Console:
navigator.serviceWorker.controller.postMessage({ type: 'LOG_CACHES' });

// In sw.js:
self.addEventListener('message', (event) => {
  if (event.data.type === 'LOG_CACHES') {
    caches.keys().then(cacheNames => {
      console.log('Available caches:', cacheNames);
    });
  }
});
```

### Clear Everything & Restart

```bash
# Clear cache:
# DevTools → Application → Storage → Clear site data

# Stop and rebuild:
npm run build
npm start

# Hard refresh (bypass cache):
# Windows: Ctrl+Shift+R
# Mac: Cmd+Shift+R
```

### Test with ngrok (Share Local App)

```bash
# Install ngrok
npm install -g ngrok

# Start your app
npm start

# In another terminal
ngrok http 3000

# Share the HTTPS URL with others
# They can test install on real devices
```

---

## Next Steps

1. ✅ Generate icons (see PWA_ICONS_GUIDE.md)
2. ✅ Run `npm run build && npm start`
3. ✅ Test install prompt in DevTools
4. ✅ Test offline functionality
5. ✅ Run Lighthouse audit
6. ✅ Test on real Android/iPhone devices
7. ✅ Deploy to Vercel
8. ✅ Test on production domain
