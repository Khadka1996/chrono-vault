'use client';

import Link from 'next/link';
import { Shield, CheckCircle, DollarSign, FileText } from 'lucide-react';

export default function InsurancePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/services" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to Services
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Collection Insurance
          </h1>
          <p className="text-2xl text-amber-800">Comprehensive protection for your valuable treasures</p>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-serif font-bold mb-4">Protect What You Love</h2>
          <p className="text-amber-100 text-lg">Standard homeowners insurance often doesn't cover collectibles properly. Our specialized collection insurance provides complete protection for your items with coverage tailored to the collectible market.</p>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Why Specialized Insurance?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: 'Agreed Value', desc: 'You set the value, we insure for that amount - no depreciation' },
              { title: 'No Deductible', desc: 'Full coverage with zero deductible on claims' },
              { title: 'Appreciation', desc: 'Your item\'s increasing value is automatically covered' },
              { title: 'Worldwide', desc: 'Protection whether items are at home, traveling, or at shows' },
              { title: 'Expert Handling', desc: 'Claims expertise in collectible valuations' },
              { title: 'Flexible Plans', desc: 'Customize coverage to your collection needs' }
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-amber-200">
                <h3 className="font-bold text-amber-950 mb-2">{item.title}</h3>
                <p className="text-amber-700">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-200 mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Coverage Options</h2>
          <div className="space-y-6">
            {[
              {
                title: 'Single Item Coverage',
                items: ['Individual high-value items', 'Starting at $10,000', 'Appraisal included', 'Flexible terms']
              },
              {
                title: 'Collection Coverage',
                items: ['Multiple items', 'Inventory-based', 'Regular updates', 'Price breaks']
              },
              {
                title: 'In Transit Coverage',
                items: ['Shipping protection', 'Covers loss or damage', 'Worldwide coverage', 'Peace of mind']
              }
            ].map((option, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-amber-200">
                <h3 className="text-lg font-bold text-amber-950 mb-4">{option.title}</h3>
                <ul className="grid md:grid-cols-2 gap-3">
                  {option.items.map((item, j) => (
                    <div key={j} className="flex items-center gap-2 text-amber-700">
                      <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">What's Covered</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: Shield, title: 'Theft', desc: 'Full protection against theft' },
              { icon: Shield, title: 'Damage', desc: 'Accidental damage and breakage' },
              { icon: Shield, title: 'Loss', desc: 'Coverage for loss during transit' },
              { icon: Shield, title: 'Environmental', desc: 'Water damage and natural disasters' }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-white rounded-xl p-6 border border-amber-200">
                  <Icon className="w-6 h-6 text-amber-600 mb-3" />
                  <h3 className="font-bold text-amber-950 mb-2">{item.title}</h3>
                  <p className="text-amber-700">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 md:p-8 border border-amber-200 mb-12">
          <div className="flex items-start gap-4">
            <FileText className="w-8 h-8 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-bold text-amber-950 mb-4">Getting Started</h2>
              <ol className="space-y-3">
                {[
                  '1. Create an inventory of your collection',
                  '2. Get items appraised by our experts',
                  '3. Receive insurance quote',
                  '4. Complete application and setup coverage',
                  '5. Enjoy comprehensive protection'
                ].map((step, i) => (
                  <li key={i} className="text-amber-700">{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Protect Your Collection</h2>
          <p className="text-amber-100 mb-8 text-lg">Get a free insurance quote today. No obligation.</p>
          <Link
            href="/contact"
            className="inline-block px-8 py-3 bg-white text-amber-900 font-bold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Get Insurance Quote
          </Link>
        </div>
      </div>
    </div>
  );
}
