// src/app/manifest.js - ESM style dynamic manifest
export default function manifest() {
  return {
    // Basic PWA Info
    name: "ChronoVault | Timeless Antiques & Vintage Collections",
    short_name: "ChronoVault",
    description: "Discover rare antiques, vintage coins, precious artifacts, and timeless collections from around the world.",
    
    // Display & Theme
    start_url: "/",
    scope: "/",
    display: "standalone", // Hides browser UI for app-like feel
    orientation: "portrait-primary",
    
    // Colors for splash screen & status bar
    theme_color: "#1a365d",     // Dark blue
    background_color: "#ffffff", // White
    
    // Categories for app stores
    categories: ["shopping", "commerce"],
    
    // Icons with maskable support (for adaptive icons on Android)
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192-maskable.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      // Additional sizes for splash screens
      {
        src: "/icon-144.png",
        sizes: "144x144",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-96.png",
        sizes: "96x96",
        type: "image/png",
        purpose: "any",
      },
    ],
    
    // Screenshots for install prompt on Android
    screenshots: [
      {
        src: "/screenshot-1.png",
        sizes: "540x720",
        type: "image/png",
        form_factor: "narrow",
        label: "ChronoVault App Home",
      },
      {
        src: "/screenshot-2.png",
        sizes: "1280x720",
        type: "image/png",
        form_factor: "wide",
        label: "ChronoVault Collection View",
      },
    ],
    
    // Shortcuts for quick actions
    shortcuts: [
      {
        name: "Browse Collections",
        short_name: "Browse",
        description: "Browse antique collections",
        url: "/browse",
        icons: [
          {
            src: "/icon-96.png",
            sizes: "96x96",
            type: "image/png",
          },
        ],
      },
      {
        name: "My Cart",
        short_name: "Cart",
        description: "View your shopping cart",
        url: "/cart",
        icons: [
          {
            src: "/icon-96.png",
            sizes: "96x96",
            type: "image/png",
          },
        ],
      },
    ],
    
    // Share target for sharing to the app
    share_target: {
      action: "/share",
      method: "POST",
      enctype: "multipart/form-data",
      params: {
        title: "title",
        text: "text",
        url: "url",
        files: [
          {
            name: "media",
            accept: ["image/*"],
          },
        ],
      },
    },
    
    // Protocol handlers (custom URL scheme support)
    protocol_handlers: [
      {
        protocol: "web+chronovault",
        url: "/protocol?url=%s",
      },
    ],
  };
}