'use client';

import { useState, useEffect } from 'react';
import { X, Download } from 'lucide-react';

export default function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [userDismissed, setUserDismissed] = useState(false);

  useEffect(() => {
    // Check if device is mobile or tablet
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobile =
        /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
      const isTablet =
        /(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(userAgent);

      return isMobile || isTablet;
    };

    // Check if already installed
    const checkIfInstalled = () => {
      if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsInstalled(true);
        return true;
      }
      // iOS check
      if (navigator.standalone === true) {
        setIsInstalled(true);
        return true;
      }
      return false;
    };

    setIsMobileOrTablet(checkDevice());

    if (checkIfInstalled()) {
      return;
    }

    // Listen for the beforeinstallprompt event (Android/Chrome)
    const handleBeforeInstallPrompt = (event) => {
      // Prevent the default browser install prompt
      event.preventDefault();
      // Store the event for later use
      setInstallPrompt(event);

      // Show install prompt only on mobile/tablet
      if (checkDevice() && !userDismissed) {
        setShowPrompt(true);
      }
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [userDismissed]);

  const handleInstall = async () => {
    if (!installPrompt) return;

    // Trigger the install prompt
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;

    if (outcome === 'accepted') {
      setIsInstalled(true);
      setShowPrompt(false);
    }

    // Clear the prompt after use
    setInstallPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setUserDismissed(true);
    // Remember dismissal for 7 days
    sessionStorage.setItem('pwa-dismissed', 'true');
  };

  // Don't show if already installed, not on mobile/tablet, or user dismissed
  if (isInstalled || !isMobileOrTablet || !showPrompt || userDismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 py-4 pointer-events-none">
      <div className="max-w-sm mx-auto pointer-events-auto">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-2xl p-4 flex items-center gap-3 relative overflow-hidden">
          {/* Background accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10" />

          {/* Content */}
          <div className="flex-1 relative z-10">
            {/* Icon */}
            <div className="flex items-center gap-3 mb-2">
              <div className="flex-shrink-0">
                <Download className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">
                  Install ChronoVault
                </h3>
                <p className="text-blue-100 text-xs">
                  Add to home screen for quick access
                </p>
              </div>
            </div>

            {/* Description */}
            <p className="text-blue-50 text-xs mb-3 leading-relaxed">
              Get the app-like experience. Fast, offline-capable, and always at your fingertips.
            </p>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleInstall}
                className="flex-1 bg-white text-blue-600 px-3 py-2 rounded font-medium text-sm hover:bg-blue-50 active:bg-blue-100 transition-colors duration-200"
              >
                Install Now
              </button>
              <button
                onClick={handleDismiss}
                className="px-3 py-2 text-white hover:bg-white/20 rounded transition-colors duration-200"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* iOS Users Fallback Message */}
        <IOSInstallHint />
      </div>
    </div>
  );
}

function IOSInstallHint() {
  const [isIOS, setIsIOS] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const checkIOS = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent) && !navigator.standalone;
    };

    if (checkIOS()) {
      setIsIOS(true);
      setShowHint(true);
    }
  }, []);

  if (!isIOS || !showHint) return null;

  return (
    <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
      <p className="text-amber-900 text-xs">
        <span className="font-semibold">iOS User?</span> Tap the Share button, then "Add to Home Screen" to install.
      </p>
      <button
        onClick={() => setShowHint(false)}
        className="text-amber-600 text-xs mt-2 hover:text-amber-700"
      >
        Got it
      </button>
    </div>
  );
}