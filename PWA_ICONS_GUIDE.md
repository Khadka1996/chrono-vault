# PWA Icons Setup Guide

## Generate Icons Using Online Tools (Easiest)

### Option 1: Using favicon.io (Recommended)
1. Go to https://favicon.io/
2. Upload your logo (or create one)
3. Download the favicon package
4. Copy these files to `/public`:
   - `icon-192.png` (192x192)
   - `icon-512.png` (512x512)
   - `apple-touch-icon.png` (180x180)
   - `favicon.ico`
   - `favicon-32x32.png`
   - `favicon-16x16.png`

### Option 2: Using Maskable.app (For Modern Android)
1. Go to https://maskable.app/
2. Upload your icon (square logo recommended)
3. Generate maskable icons
4. Copy these to `/public`:
   - `icon-192-maskable.png`
   - `icon-512-maskable.png`

### Option 3: Using PWA Builder (Comprehensive)
1. Go to https://www.pwabuilder.com/
2. Enter your URL or upload your icon
3. Generate all icon sizes automatically
4. Download and extract to `/public`

---

## Create Icons Locally (Using ImageMagick)

If you have a logo file (e.g., `logo.png`):

```bash
# Install ImageMagick if not already installed
sudo apt-get install imagemagick  # Ubuntu/Debian
brew install imagemagick          # macOS

# Create different sizes from your logo
convert logo.png -resize 192x192 /public/icon-192.png
convert logo.png -resize 512x512 /public/icon-512.png
convert logo.png -resize 180x180 /public/apple-touch-icon.png
convert logo.png -resize 96x96 /public/icon-96.png
convert logo.png -resize 144x144 /public/icon-144.png
convert logo.png -resize 32x32 /public/favicon-32x32.png
convert logo.png -resize 16x16 /public/favicon-16x16.png

# Create ICO format for favicon
convert logo.png -define icon:auto-resize=32,16 /public/favicon.ico

# Create maskable versions (add transparent padding)
convert logo.png -resize 192x192 -extent 192x192 -gravity center -background transparent /public/icon-192-maskable.png
convert logo.png -resize 512x512 -extent 512x512 -gravity center -background transparent /public/icon-512-maskable.png
```

---

## Using ffmpeg (Video to Icon)

If you want to create icons from a video thumbnail:

```bash
ffmpeg -i video.mp4 -ss 00:00:01 -vf scale=512:512 /public/icon-512.png
```

---

## Quick Test

After adding icons, check if they load:

```bash
# Build and test
npm run build
npm start

# Visit these URLs in your browser to verify:
# - http://localhost:3000/icon-192.png
# - http://localhost:3000/icon-512.png
# - http://localhost:3000/favicon.ico
```

---

## Icon Checklist

Make sure you have in `/public`:
- ✅ `favicon.ico` (16x16, 32x32)
- ✅ `favicon-16x16.png`
- ✅ `favicon-32x32.png`
- ✅ `icon-96.png` (shortcuts)
- ✅ `icon-144.png` (backup)
- ✅ `icon-192.png` (home screen)
- ✅ `icon-192-maskable.png` (adaptive Android)
- ✅ `icon-512.png` (splash screen)
- ✅ `icon-512-maskable.png` (adaptive Android)
- ✅ `apple-touch-icon.png` (iOS)
- ✅ `badge-96.png` (notifications, optional)

---

## Pro Tips

1. **Keep icons square** - Use 1:1 ratio for best results
2. **Use simple designs** - Avoid complex details in small sizes
3. **Ensure contrast** - Test on both light and dark backgrounds
4. **Transparent background** - Recommended for maskable icons
5. **Consistent branding** - Use your company colors and logo

---

## References

- [Web App Manifest Spec](https://www.w3.org/TR/appmanifest/)
- [Android Adaptive Icons](https://developer.android.com/guide/practices/ui_guidelines/icon_design_adaptive)
- [iOS App Icon Requirements](https://developer.apple.com/design/human-interface-guidelines/app-icons)
