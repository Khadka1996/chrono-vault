'use client';

import Link from 'next/link';
import { CheckCircle, Award, Clock, FileText } from 'lucide-react';

export default function AuthenticationPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <Link href="/services" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to Services
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Authentication Service
          </h1>
          <p className="text-2xl text-amber-800">Expert verification for peace of mind</p>
        </div>

        {/* Overview */}
        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-serif font-bold mb-4">Why Choose Our Authentication?</h2>
          <p className="text-amber-100 text-lg leading-relaxed">
            Our team of certified experts brings decades of combined experience in authentication and appraisal. We employ state-of-the-art testing methods and rigorous examination protocols to verify the authenticity of every piece.
          </p>
        </div>

        {/* Process */}
        <div className="mb-12">
          <h2 className="text-4xl font-serif font-bold text-amber-950 mb-8">Our Authentication Process</h2>
          <div className="space-y-6">
            {[
              {
                step: 1,
                title: 'Initial Examination',
                description: 'Visual inspection, measurements, weight verification, and material identification using professional equipment.'
              },
              {
                step: 2,
                title: 'Advanced Testing',
                description: 'Scientific testing including metallurgical analysis, isotope dating, spectroscopy, and specialized techniques for your item type.'
              },
              {
                step: 3,
                title: 'Historical Research',
                description: 'Comprehensive documentation research, provenance verification, and historical context analysis.'
              },
              {
                step: 4,
                title: 'Expert Review',
                description: 'Review by multiple certified experts and final determination with detailed findings.'
              },
              {
                step: 5,
                title: 'Certification',
                description: 'Receive official Certificate of Authenticity with complete documentation and test results.'
              }
            ].map((item, index) => (
              <div key={index} className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                    {item.step}
                  </div>
                </div>
                <div className="flex-1 pt-2">
                  <h3 className="text-xl font-bold text-amber-950 mb-2">{item.title}</h3>
                  <p className="text-amber-700 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What We Test */}
        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 mb-12 border border-amber-200">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">What We Authenticate</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {['Ancient Coins', 'Medieval Artifacts', 'Rare Jewelry', 'Historical Documents', 'Vintage Watches', 'Precious Stones', 'Stamps & Currency', 'Military Collectibles'].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
                <span className="text-amber-900 font-semibold">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Timeline & Pricing</h2>
          <div className="bg-white rounded-xl border border-amber-200 overflow-hidden">
            <div className="p-6 md:p-8 border-b border-amber-200">
              <div className="flex items-start gap-4">
                <Clock className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-amber-950 mb-2">Standard Authentication</h3>
                  <p className="text-amber-700">3-5 business days | $150-$500 depending on item complexity</p>
                </div>
              </div>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex items-start gap-4">
                <Clock className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-amber-950 mb-2">Expedited Service</h3>
                  <p className="text-amber-700">24-48 hours | 50% surcharge + base authentication fee</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Certificate Details */}
        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-200 mb-12">
          <div className="flex items-start gap-4 mb-6">
            <FileText className="w-8 h-8 text-amber-600 flex-shrink-0" />
            <div>
              <h2 className="text-3xl font-serif font-bold text-amber-950 mb-4">Certificate of Authenticity</h2>
              <p className="text-amber-700 mb-6">Your certificate includes:</p>
            </div>
          </div>
          <ul className="grid md:grid-cols-2 gap-4">
            {[
              'High-resolution photographs',
              'Detailed condition report',
              'Expert examination findings',
              'Scientific test results',
              'Historical documentation',
              'Assigned reference number',
              'Expert signatures',
              'Tamper-proof hologram',
              'Fraud guarantee',
              'Insurance valuation'
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-amber-900">
                <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Ready for Authentication?</h2>
          <p className="text-amber-100 mb-8 text-lg">Submit your items for expert verification today.</p>
          <Link
            href="/contact"
            className="inline-block px-8 py-3 bg-white text-amber-900 font-bold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Request Authentication
          </Link>
        </div>
      </div>
    </div>
  );
}
