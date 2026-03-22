// coincollection/src/app/components/Header.js
'use client';

import Link from 'next/link';
import { Menu, X, Mail, MessageCircle, Shield } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import UserMenu from './header/UserMenu';
import CartDrawer from './header/CartDrawer';
import OrdersButton from './header/OrdersButton';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Handle safe area insets for modern phones
  useEffect(() => {
    const handleResize = () => {
      document.documentElement.style.setProperty(
        '--safe-area-inset-left', 
        'env(safe-area-inset-left, 0px)'
      );
      document.documentElement.style.setProperty(
        '--safe-area-inset-right', 
        'env(safe-area-inset-right, 0px)'
      );
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { name: 'Home', href: '/', exact: true },
    { name: 'Collections', href: '/collections' },
    { name: 'Coins', href: '/category/coins' },
    { name: 'Jewelry', href: '/category/jewelry' },
    { name: 'Artifacts', href: '/category/artifacts' },
    { name: 'About', href: '/about' },
  ];

  return (
    <>
      {/* Top Info Bar */}
      <div className="bg-gradient-to-r from-amber-800 to-amber-900 text-amber-100 text-sm py-1 px-4 safe-area-padding">
        <div className="container mx-auto flex items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <Shield size={16} />
            <span className="font-semibold">Authentic Collector</span>
          </div>
          <a href="mailto:contact@chronovault.com" className="flex items-center gap-2 hover:text-amber-50 transition-colors">
            <Mail size={16} />
            <span className="text-xs sm:text-sm">contact@chronovault.com</span>
          </a>
          <a href="https://wa.me/919823153502" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-amber-50 transition-colors">
            <MessageCircle size={16} />
            <span className="text-xs sm:text-sm">+91 98231 53502</span>
          </a>
        </div>
      </div>

      {/* Main Header */}
      <header 
        className={`sticky top-0 z-50 transition-all duration-300 safe-area-padding ${
          scrolled 
            ? 'bg-amber-950/98 backdrop-blur-xl shadow-lg border-b border-amber-800/50' 
            : 'bg-amber-900/95 backdrop-blur-md border-b border-amber-800'
        }`}
      >
        <div className="container mx-auto px-4">
          <div className="py-1">
            <div className="flex items-center justify-between gap-4">
              
              {/* Left: Mobile Menu + Logo */}
              <div className="flex items-center gap-4 flex-1 md:flex-none">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2.5 rounded-lg hover:bg-amber-800/50 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                  aria-label="Toggle menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>

                {/* Logo - Show full name on desktop, just logo on mobile */}
                <Link 
                  href="/" 
                  className="flex items-center gap-3 group flex-shrink-0"
                  aria-label="ChronoVault Home"
                >
                  <div className="relative">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                      {/* Simplified ChronoVault Logo */}
                      <svg 
                        className="w-6 h-6 md:w-7 md:h-7 text-amber-50" 
                        fill="currentColor" 
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86l-3.42 3.42c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l3.42-3.42c.39-.39.39-1.02 0-1.41z" />
                        <circle cx="12" cy="8.5" r="1.5" />
                        <circle cx="8.5" cy="12" r="1.5" />
                        <circle cx="15.5" cy="12" r="1.5" />
                      </svg>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-amber-400 rounded-full border-2 md:border-4 border-amber-900 shadow-md"></div>
                  </div>
                  <div className="hidden md:flex flex-col">
                    <h1 className="text-2xl font-serif font-bold text-amber-50">
                      ChronoVault
                    </h1>
                    <p className="text-xs text-amber-300">
                      Timeless Treasures
                    </p>
                  </div>
                  <div className="md:hidden">
                    <h1 className="text-xl font-serif font-bold text-amber-50">
                      ChronoVault
                    </h1>
                  </div>
                </Link>
              </div>

              {/* Desktop Navigation - Hidden on mobile */}
              <nav className="hidden lg:flex items-center gap-6 mx-8">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`relative px-3 py-1 font-medium transition-colors rounded-lg min-h-[40px] flex items-center ${
                      (item.exact ? pathname === item.href : pathname.startsWith(item.href))
                        ? 'text-amber-50 bg-amber-800/30'
                        : 'text-amber-100 hover:text-amber-50 hover:bg-amber-800/20'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>

              {/* Right: Actions - Optimized for mobile */}
              <div className="flex items-center gap-2 md:gap-3">
                {/* User Menu - Hidden on very small screens */}
                <div className="hidden sm:block">
                  <UserMenu />
                </div>

                {/* My Orders */}
                <OrdersButton />

                {/* Cart */}
                <CartDrawer />
              </div>
            </div>

            {/* Desktop Category Navigation */}
            <div className="hidden lg:flex justify-center mt-1 pb-1">
              <div className="flex items-center gap-6">
                {['Ancient', 'Medieval', 'Gold & Silver', 'World Coins', 'Paper Money', 'Vintage'].map((category) => (
                  <Link
                    key={category}
                    href={`/category/${category.toLowerCase().replace(/ /g, '-')}`}
                    className="text-sm text-amber-300 hover:text-amber-200 transition-colors py-2"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu with Safe Area Support */}
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            
            {/* Menu Content */}
            <div className="lg:hidden fixed inset-x-0 top-[calc(100%+1px)] z-50 bg-amber-950 border-t border-amber-800 shadow-2xl safe-area-padding pb-[env(safe-area-inset-bottom,0px)]">
              <div className="max-h-[calc(100vh-140px)] overflow-y-auto">
                <nav className="py-6 px-6">
                  {navItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block py-4 text-lg font-medium border-b border-amber-800/50 last:border-0 min-h-[52px] flex items-center ${
                        (item.exact ? pathname === item.href : pathname.startsWith(item.href))
                          ? 'text-amber-50 font-semibold'
                          : 'text-amber-100 hover:text-amber-50'
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                  
                  {/* Mobile Categories */}
                  <div className="mt-6 pt-6 border-t border-amber-800/50">
                    <h3 className="text-sm font-semibold text-amber-300 mb-4">Categories</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {['Ancient', 'Medieval', 'Gold', 'Silver', 'World', 'Paper'].map((cat) => (
                        <Link
                          key={cat}
                          href={`/category/${cat.toLowerCase()}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="px-4 py-3 bg-amber-800/30 hover:bg-amber-800/50 rounded-lg text-center transition-colors min-h-[44px] flex items-center justify-center"
                        >
                          {cat}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions for Mobile */}
                  <div className="mt-6 pt-6 border-t border-amber-800/50 grid grid-cols-3 gap-3">
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex flex-col items-center p-3 hover:bg-amber-800/30 rounded-lg transition-colors"
                    >
                      <svg className="w-6 h-6 text-amber-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span className="text-xs text-amber-300">Wishlist</span>
                    </Link>
                    <Link
                      href="/collections"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex flex-col items-center p-3 hover:bg-amber-800/30 rounded-lg transition-colors"
                    >
                      <svg className="w-6 h-6 text-amber-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs text-amber-300">Collections</span>
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex flex-col items-center p-3 hover:bg-amber-800/30 rounded-lg transition-colors"
                    >
                      <svg className="w-6 h-6 text-amber-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span className="text-xs text-amber-300">Orders</span>
                    </Link>
                  </div>
                </nav>
                
                {/* Mobile User Info */}
                <div className="p-6 border-t border-amber-800/50 bg-amber-900/30">
                  {user ? (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center text-lg font-bold">
                        {user.name?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-amber-100">{user.name}</p>
                        <p className="text-sm text-amber-400">Your Collection: {user.collectionCount} items</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-amber-300 text-center text-sm">Sign in to access your collection</p>
                      <div className="grid grid-cols-2 gap-3">
                        <Link
                          href="/auth"
                          className="px-4 py-3 bg-amber-800/50 hover:bg-amber-800 rounded-lg text-center font-medium min-h-[44px] flex items-center justify-center"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          className="px-4 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 rounded-lg text-center font-medium min-h-[44px] flex items-center justify-center"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Join Free
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </header>
    </>
  );
}