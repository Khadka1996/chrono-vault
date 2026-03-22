'use client';

import Link from 'next/link';
import { Wrench, Eye, Heart, AlertCircle } from 'lucide-react';

export default function RestorationPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/services" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to Services
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Professional Restoration
          </h1>
          <p className="text-2xl text-amber-800">Expert care and conservation for your treasures</p>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-serif font-bold mb-4">Specialist Restoration</h2>
          <p className="text-amber-100 text-lg">Our restoration experts specialize in the gentle care and preservation of historical artifacts. We use only museum-approved techniques and materials to enhance your items while maintaining their integrity and value.</p>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Restoration Services</h2>
          <div className="space-y-6">
            {[
              {
                icon: Eye,
                title: 'Gentle Cleaning',
                desc: 'Professional cleaning using conservation-approved methods that remove dirt and oxidation while preserving original patina'
              },
              {
                icon: Wrench,
                title: 'Conservation',
                desc: 'Stabilization and preservation of fragile items to prevent further deterioration'
              },
              {
                icon: Heart,
                title: 'Jewelry Restoration',
                desc: 'Polishing, repair, and restoration of rings, necklaces, bracelets, and other precious items'
              },
              {
                icon: Wrench,
                title: 'Metal Treatment',
                desc: 'Specialized treatment for oxidation, rust, and corrosion on coins, artifacts, and metalwork'
              }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-white rounded-xl p-6 border border-amber-200">
                  <div className="flex items-start gap-4">
                    <Icon className="w-8 h-8 text-amber-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-lg font-bold text-amber-950 mb-2">{item.title}</h3>
                      <p className="text-amber-700">{item.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-200 mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Our Philosophy</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-amber-950 mb-4">Conservation First</h3>
              <p className="text-amber-700 leading-relaxed">We prioritize the preservation of your item's original character and historical value above all else. Reversible techniques are always preferred.</p>
            </div>
            <div>
              <h3 className="font-bold text-amber-950 mb-4">Museum Standards</h3>
              <p className="text-amber-700 leading-relaxed">All work follows international conservation standards and uses only archival-quality materials approved by experts.</p>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Before & After Documentation</h2>
          <div className="bg-white rounded-xl p-6 border border-amber-200">
            <p className="text-amber-700 mb-4">Every restoration includes:</p>
            <ul className="space-y-3">
              {[
                'High-resolution before photos',
                'Documentation of restoration process',
                'High-resolution after photos',
                'Detailed conservation report',
                'Care instructions for future preservation',
                'Certification of work completed'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-amber-900">
                  <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 md:p-8 rounded mb-12">
          <div className="flex gap-4">
            <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-yellow-900 mb-2">Important Note</h3>
              <p className="text-yellow-800">Always consult with a restoration expert before attempting any cleaning or repair. Improper handling can significantly damage value and condition.</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Restore Your Treasures</h2>
          <p className="text-amber-100 mb-8 text-lg">Schedule a consultation with our restoration specialists.</p>
          <Link
            href="/contact"
            className="inline-block px-8 py-3 bg-white text-amber-900 font-bold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Request Restoration
          </Link>
        </div>
      </div>
    </div>
  );
}
