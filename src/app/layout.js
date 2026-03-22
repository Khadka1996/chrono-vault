import { Poppins } from "next/font/google";
import "./globals.css";
import ConditionalHeader from "./components/ConditionalHeader";
import ConditionalFooter from "./components/ConditionalFooter";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import PWARegister from "./components/PWARegister";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-poppins',
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata = {
  title: "ChronoVault | Timeless Antiques & Vintage Collections",
  description: "Discover rare antiques, vintage coins, precious artifacts, and timeless collections from around the world. Your trusted marketplace for historical treasures.",
  keywords: "antiques, vintage collection, rare coins, precious artifacts, historical items, antique marketplace, vintage selling platform",
  authors: [{ name: "ChronoVault" }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  manifest: "/manifest.webmanifest", // ← Tells Next.js to use app/manifest.js
  
  // Favicon configuration
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
  
  openGraph: {
    title: "ChronoVault | Timeless Antiques & Vintage Collections",
    description: "Discover rare antiques, vintage coins, precious artifacts, and timeless collections",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ChronoVault - Antique Marketplace",
      },
    ],
  },
  
  twitter: {
    card: 'summary_large_image',
    title: "ChronoVault | Timeless Antiques & Vintage Collections",
    description: "Discover rare antiques, vintage coins, precious artifacts, and timeless collections",
    images: ['/og-image.png'],
  },
  
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // PWA enhancements
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ChronoVault",
  },
  
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={poppins.variable}>
      <head>
        {/* Favicons */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        
        {/* PWA & Mobile Web App Support */}
        <meta name="theme-color" content="#1a365d" />
        <meta name="background-color" content="#ffffff" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="ChronoVault" />
        
        {/* Startup splash screen images (iOS) */}
        <link rel="apple-touch-startup-image" href="/splash-512.png" />
        
        {/* Additional PWA meta tags */}
        <meta name="description" content="Discover rare antiques, vintage coins, precious artifacts, and timeless collections from around the world." />
        <meta name="keywords" content="antiques, vintage, coins, collections, marketplace" />
        
        {/* Manifest */}
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-white" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>
            <ConditionalHeader />
            <main className="flex-grow">
              {children}
            </main>
            <ConditionalFooter />
            
            {/* PWA Components */}
            <PWAInstallPrompt />
            <PWARegister />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}