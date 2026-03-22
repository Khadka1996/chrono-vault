'use client';

import Link from 'next/link';
import { 
  Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, 
  Shield, Award, Truck, Clock, CheckCircle, Globe, Heart
} from 'lucide-react';

export default function Footer() {
  const categories = [
    { name: 'Coins', href: '/category/coins' },
    { name: 'Jewelry', href: '/category/jewelry' },
    { name: 'Artifacts', href: '/category/artifacts' },
  ];

  const services = [
    { name: 'Authentication', href: '/services/authentication' },
    { name: 'Restoration', href: '/services/restoration' },
    { name: 'Insurance', href: '/services/insurance' },
  ];

  const company = [
    { name: 'About ChronoVault', href: '/about' },
    { name: 'Our Mission', href: '/mission' },
    { name: 'Trust & Safety', href: '/trust' },
    { name: 'Contact Team', href: '/contact' },
  ];

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com/chronovault', label: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com/chronovault', label: 'Twitter' },
    { icon: Instagram, href: 'https://instagram.com/chronovault', label: 'Instagram' },
    { icon: Youtube, href: 'https://youtube.com/chronovault', label: 'YouTube' },
  ];

  return (
    <footer className="bg-amber-900 text-amber-50 border-t border-amber-800">
      {/* Trust Badges - Amber Theme */}
      <div className="bg-gradient-to-r from-amber-800 to-amber-700/90 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 p-4 bg-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50">
              <div className="p-3 bg-gradient-to-br from-amber-700 to-amber-600 rounded-lg">
                <Shield className="w-6 h-6 text-amber-50" />
              </div>
              <div>
                <h4 className="font-bold text-amber-50">100% Authentic</h4>
                <p className="text-sm text-amber-300">Expert Verified</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 bg-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50">
              <div className="p-3 bg-gradient-to-br from-amber-700 to-amber-600 rounded-lg">
                <Award className="w-6 h-6 text-amber-50" />
              </div>
              <div>
                <h4 className="font-bold text-amber-50">Secure Payment</h4>
                <p className="text-sm text-amber-300">Encrypted & Safe</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 bg-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50">
              <div className="p-3 bg-gradient-to-br from-amber-700 to-amber-600 rounded-lg">
                <Truck className="w-6 h-6 text-amber-50" />
              </div>
              <div>
                <h4 className="font-bold text-amber-50">Global Shipping</h4>
                <p className="text-sm text-amber-300">Worldwide Delivery</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 bg-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50">
              <div className="p-3 bg-gradient-to-br from-amber-700 to-amber-600 rounded-lg">
                <Clock className="w-6 h-6 text-amber-50" />
              </div>
              <div>
                <h4 className="font-bold text-amber-50">24/7 Support</h4>
                <p className="text-sm text-amber-300">Always Here for You</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            {/* Brand Section */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-10 h-10 text-amber-50" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86l-3.42 3.42c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l3.42-3.42c.39-.39.39-1.02 0-1.41z" />
                    <circle cx="12" cy="8.5" r="1.5" />
                    <circle cx="8.5" cy="12" r="1.5" />
                    <circle cx="15.5" cy="12" r="1.5" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-3xl font-serif font-bold text-amber-50">ChronoVault</h2>
                  <p className="text-amber-300">Timeless Treasures Marketplace</p>
                </div>
              </div>
              <p className="text-amber-300 mb-8 leading-relaxed max-w-md">
                Your premier destination for authentic historical artifacts, rare coins, and vintage 
                collectibles. Every piece tells a story, certified for your peace of mind.
              </p>
              <div className="flex gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-800 to-amber-700 flex items-center justify-center border border-amber-700/50 hover:from-amber-700 hover:to-amber-600 hover:scale-110 transition-all duration-300"
                  >
                    <social.icon size={22} className="text-amber-100" />
                  </a>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-lg font-bold text-amber-50 mb-6 pb-2 border-b border-amber-800">Categories</h3>
              <ul className="space-y-3">
                {categories.map((item) => (
                  <li key={item.name}>
                    <Link 
                      href={item.href} 
                      className="text-amber-300 hover:text-amber-50 transition-colors flex items-center gap-2 group"
                    >
                      <CheckCircle className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h3 className="text-lg font-bold text-amber-50 mb-6 pb-2 border-b border-amber-800">Services</h3>
              <ul className="space-y-3">
                {services.map((item) => (
                  <li key={item.name}>
                    <Link 
                      href={item.href} 
                      className="text-amber-300 hover:text-amber-50 transition-colors flex items-center gap-2 group"
                    >
                      <CheckCircle className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className="text-lg font-bold text-amber-50 mb-6 pb-2 border-b border-amber-800">Company</h3>
              <ul className="space-y-3">
                {company.map((item) => (
                  <li key={item.name}>
                    <Link 
                      href={item.href} 
                      className="text-amber-300 hover:text-amber-50 transition-colors flex items-center gap-2 group"
                    >
                      <CheckCircle className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="border-t border-amber-800 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center md:items-start gap-3 p-4 bg-amber-900/30 rounded-xl border border-amber-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-800/50 rounded-lg">
                  <Mail className="w-5 h-5 text-amber-300" />
                </div>
                <h4 className="font-bold text-amber-50">Email Support</h4>
              </div>
              <a href="mailto:support@chronovault.com" className="text-amber-300 hover:text-amber-50 text-lg">
                support@chronovault.com
              </a>
            </div>
            
            <div className="flex flex-col items-center md:items-start gap-3 p-4 bg-amber-900/30 rounded-xl border border-amber-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-800/50 rounded-lg">
                  <Phone className="w-5 h-5 text-amber-300" />
                </div>
                <h4 className="font-bold text-amber-50">Phone Support</h4>
              </div>
              <a href="tel:+18005551234" className="text-amber-300 hover:text-amber-50 text-lg">
                +1 (800) 555-1234
              </a>
            </div>
            
            <div className="flex flex-col items-center md:items-start gap-3 p-4 bg-amber-900/30 rounded-xl border border-amber-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-800/50 rounded-lg">
                  <MapPin className="w-5 h-5 text-amber-300" />
                </div>
                <h4 className="font-bold text-amber-50">Global Headquarters</h4>
              </div>
              <p className="text-amber-300 text-center md:text-left">
                123 Heritage Lane<br />
                Antiqua, AC 12345 USA
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-amber-950 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Copyright */}
            <div className="text-amber-400 text-sm order-2 md:order-1 text-center md:text-left">
              © {new Date().getFullYear()} ChronoVault Marketplace. All rights reserved.
            </div>
            
            {/* Links */}
            <div className="flex flex-wrap justify-center gap-4 order-1 md:order-2">
              <Link href="/privacy" className="text-amber-400 hover:text-amber-50 text-sm transition-colors">
                Privacy Policy
              </Link>
              <span className="text-amber-600">•</span>
              <Link href="/terms" className="text-amber-400 hover:text-amber-50 text-sm transition-colors">
                Terms of Service
              </Link>
              <span className="text-amber-600">•</span>
              <Link href="/cookies" className="text-amber-400 hover:text-amber-50 text-sm transition-colors">
                Cookie Policy
              </Link>
              <span className="text-amber-600">•</span>
              <Link href="/sitemap" className="text-amber-400 hover:text-amber-50 text-sm transition-colors">
                Sitemap
              </Link>
            </div>
            
            {/* Creator Credit */}
            <div className="order-3 text-center md:text-right">
              <a 
                href="https://khadka-manish.com.np" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-amber-500 hover:text-amber-300 transition-colors text-sm"
              >
                <span>Designed & Developed by</span>
                <span className="font-bold text-amber-400 group-hover:text-amber-300">MNZ</span>
                <Heart size={14} className="text-amber-500 group-hover:text-amber-400 fill-amber-500/20 group-hover:fill-amber-400/30" />
              </a>
            </div>
          </div>
          
          {/* Certifications */}
          <div className="mt-6 pt-6 border-t border-amber-800/50 text-center">
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-amber-500">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>International Antique Dealers Association</span>
              </div>
              <span className="hidden md:inline text-amber-600">•</span>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>BBB Accredited Business</span>
              </div>
              <span className="hidden md:inline text-amber-600">•</span>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>SSL Secure Connection</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}