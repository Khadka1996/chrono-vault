'use client';

import Link from 'next/link';
import { Heart, Globe, Zap, Users } from 'lucide-react';

export default function MissionPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/about" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to About
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Our Mission
          </h1>
          <p className="text-2xl text-amber-800">Preserving history, connecting collectors, celebrating timelessness</p>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-serif font-bold mb-4">The ChronoVault Mission</h2>
          <p className="text-amber-100 text-lg mb-4">To preserve and celebrate humanity's treasured heritage by creating a trusted, transparent, and accessible global marketplace where collectors, historians, and enthusiasts can discover, authenticate, and appreciate timeless artifacts.</p>
          <p className="text-amber-100 text-lg">We believe that every antique, coin, and artifact tells a story—and that these stories deserve to be preserved and shared for generations to come.</p>
        </div>

        <div className="mb-16">
          <h2 className="text-4xl font-serif font-bold text-amber-950 mb-12">Our Core Values</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                icon: Heart,
                title: 'Authenticity',
                desc: 'Every piece is thoroughly verified and authenticated. We never compromise on truthfulness or accuracy. Your trust is our most valuable asset.'
              },
              {
                icon: Globe,
                title: 'Preservation',
                desc: 'We are stewards of history. Each item we handle deserves respect, care, and proper preservation for future generations.'
              },
              {
                icon: Zap,
                title: 'Innovation',
                desc: 'We leverage cutting-edge technology to make collecting accessible, transparent, and streamlined for modern collectors.'
              },
              {
                icon: Users,
                title: 'Community',
                desc: 'We foster a vibrant community of passionate collectors, experts, and historians who share a love for timeless treasures.'
              }
            ].map((value, i) => {
              const Icon = value.icon;
              return (
                <div key={i} className="bg-white rounded-xl p-8 border border-amber-200">
                  <Icon className="w-12 h-12 text-amber-600 mb-4" />
                  <h3 className="text-2xl font-bold text-amber-950 mb-3">{value.title}</h3>
                  <p className="text-amber-700 leading-relaxed">{value.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-4xl font-serif font-bold text-amber-950 mb-8">Our Vision for the Future</h2>
          <div className="bg-white rounded-xl p-8 md:p-12 border border-amber-200">
            <p className="text-amber-900 text-lg leading-relaxed mb-6">
              We envision a world where:
            </p>
            <ul className="space-y-4">
              {[
                'Every collector has access to authenticated, verified treasures from around the world',
                'Historical artifacts are properly preserved and protected for future generations',
                'Technology enables seamless, secure, and transparent transactions',
                'Experts and enthusiasts collaborate to document and share the stories behind collections',
                'Collecting is enjoyable, educational, and rewarding for people of all experience levels'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4">
                  <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                  </div>
                  <span className="text-amber-900 text-lg">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-4xl font-serif font-bold text-amber-950 mb-8">Why We Do This</h2>
          <div className="space-y-6">
            <div className="bg-amber-50 rounded-xl p-8 border border-amber-200">
              <h3 className="text-2xl font-bold text-amber-950 mb-3">Preserving History</h3>
              <p className="text-amber-800 leading-relaxed">Every artifact carries within it the weight of history. By connecting these treasures with passionate collectors, we ensure they are preserved and appreciated rather than lost to time.</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-8 border border-amber-200">
              <h3 className="text-2xl font-bold text-amber-950 mb-3">Connecting Collectors</h3>
              <p className="text-amber-800 leading-relaxed">The collecting community deserves a platform that celebrates expertise, values authenticity, and creates meaningful connections between like-minded enthusiasts worldwide.</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-8 border border-amber-200">
              <h3 className="text-2xl font-bold text-amber-950 mb-3">Building Trust</h3>
              <p className="text-amber-800 leading-relaxed">In a market often plagued by forgeries and deception, we've made authentication and transparency our foundation. Trust is everything.</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Join Our Mission</h2>
          <p className="text-amber-100 mb-8 text-lg">Help us preserve and celebrate the world's treasures. Become part of the ChronoVault community today.</p>
          <Link
            href="/collections"
            className="inline-block px-8 py-3 bg-white text-amber-900 font-bold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Explore Collections
          </Link>
        </div>
      </div>
    </div>
  );
}
