'use client';

import Link from 'next/link';
import { Shield, CheckCircle, Award, Lock } from 'lucide-react';

export default function TrustPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/about" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to About
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Trust & Safety
          </h1>
          <p className="text-2xl text-amber-800">Your security and peace of mind are our priorities</p>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-serif font-bold mb-4">Trust is Everything</h2>
          <p className="text-amber-100 text-lg">We've built ChronoVault on a foundation of transparency, authentication, and security. Every transaction is protected, every item is verified, and your trust is sacred.</p>
        </div>

        <div className="mb-12">
          <h2 className="text-4xl font-serif font-bold text-amber-950 mb-8">Our Trust & Safety Features</h2>
          <div className="space-y-6">
            {[
              {
                icon: Award,
                title: 'Expert Authentication',
                desc: 'Every item is verified by certified experts using state-of-the-art testing methods'
              },
              {
                icon: Shield,
                title: 'Secure Payments',
                desc: 'All transactions use encrypted, fraud-protected payment gateways'
              },
              {
                icon: Lock,
                title: 'Buyer Protection',
                desc: '100% guarantee - if items aren\'t as described, we make it right'
              },
              {
                icon: CheckCircle,
                title: 'Seller Verification',
                desc: 'All sellers are verified, background checked, and rated'
              },
              {
                icon: Award,
                title: 'Escrow Services',
                desc: 'High-value items held in secure escrow until both parties are satisfied'
              },
              {
                icon: Shield,
                title: 'Insurance Coverage',
                desc: 'All shipments fully insured for their declared value'
              }
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div key={i} className="bg-white rounded-xl p-6 border border-amber-200">
                  <div className="flex items-start gap-4">
                    <Icon className="w-8 h-8 text-amber-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-lg font-bold text-amber-950 mb-2">{feature.title}</h3>
                      <p className="text-amber-700">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-200 mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Certifications & Memberships</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              'International Antique Dealers Association',
              'Better Business Bureau (BBB) Accredited',
              'SSL Secure Connection Certified',
              'PCI DSS Compliance',
              'GDPR Compliant',
              'Insured Marketplace'
            ].map((cert, i) => (
              <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-lg border border-amber-200">
                <CheckCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
                <span className="text-amber-900 font-semibold">{cert}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Our Guarantee</h2>
          <div className="bg-white rounded-xl p-8 md:p-12 border-2 border-amber-600">
            <p className="text-amber-900 text-lg mb-6 font-semibold">If you're not completely satisfied with your purchase:</p>
            <ol className="space-y-4">
              {[
                'Contact us within 30 days of receipt',
                'We will dispatch a return shipping label',
                'Return the item in original condition',
                'Full refund or replacement upon inspection',
                'No questions asked guarantee'
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span className="w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-amber-900 text-lg pt-1">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Seller Protection</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 border border-amber-200">
              <h3 className="text-lg font-bold text-amber-950 mb-3">For Sellers</h3>
              <ul className="space-y-2">
                {['Payment verification', 'Buyer authentication', 'Dispute resolution', 'Fraud detection'].map((i, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-amber-700">
                    <CheckCircle className="w-5 h-5 text-amber-600" />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-xl p-6 border border-amber-200">
              <h3 className="text-lg font-bold text-amber-950 mb-3">For Buyers</h3>
              <ul className="space-y-2">
                {['Authentication guarantee', 'Return protection', 'Refund insurance', 'Dispute assistance'].map((i, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-amber-700">
                    <CheckCircle className="w-5 h-5 text-amber-600" />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Report a Concern</h2>
          <p className="text-amber-100 mb-8 text-lg">If you have safety concerns or need to report suspect activity, please contact us immediately.</p>
          <Link
            href="/contact"
            className="inline-block px-8 py-3 bg-white text-amber-900 font-bold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
