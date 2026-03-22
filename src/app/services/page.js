'use client';

import Link from 'next/link';
import { Award, Zap, Truck, Wrench, Shield, HandshakeIcon } from 'lucide-react';

export default function ServicesPage() {
  const services = [
    {
      icon: Award,
      title: 'Authentication',
      href: '/services/authentication',
      description: 'Expert verification and authentication of all historical artifacts and collectibles',
      features: ['Certificate of Authenticity', 'Expert Examination', 'Detailed Testing', 'Professional Documentation']
    },
    {
      icon: Award,
      title: 'Expert Appraisal',
      href: '/services/appraisal',
      description: 'Professional valuation services for insurance, sale, or collection purposes',
      features: ['Market Valuation', 'Historical Research', 'Condition Assessment', 'Insurance Reports']
    },
    {
      icon: Truck,
      title: 'Secure Shipping',
      href: '/services/shipping',
      description: 'Safe and insured worldwide delivery for your valuable treasures',
      features: ['Fully Insured', 'Tracked Delivery', 'Secure Packaging', 'International Coverage']
    },
    {
      icon: Wrench,
      title: 'Restoration',
      href: '/services/restoration',
      description: 'Professional restoration and conservation of historical items',
      features: ['Expert Restoration', 'Gentle Cleaning', 'Preservation Care', 'Before/After Documentation']
    },
    {
      icon: Shield,
      title: 'Insurance',
      href: '/services/insurance',
      description: 'Comprehensive insurance protection for your valuable collection',
      features: ['Full Coverage', 'Flexible Plans', 'Quick Claims', 'Appraisal Included']
    },
    {
      icon: HandshakeIcon,
      title: 'Consignment',
      href: '/services/consignment',
      description: 'Sell your treasures through our consignment program',
      features: ['Commission-Based', 'Expert Marketing', 'Professional Display', 'Dedicated Support']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-6">
            Our Services
          </h1>
          <p className="text-xl md:text-2xl text-amber-800 max-w-3xl mx-auto">
            Comprehensive solutions for collectors and treasures worldwide
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Link key={index} href={service.href}>
                <div className="h-full bg-white rounded-xl p-8 shadow-md hover:shadow-xl transition-all border border-amber-100 hover:border-amber-400 group cursor-pointer">
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-600 to-amber-500 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon size={28} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-amber-950 mb-3 group-hover:text-amber-700 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-amber-700 mb-6 leading-relaxed">
                    {service.description}
                  </p>
                  <div className="space-y-2 mb-6">
                    {service.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-amber-600">
                        <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                        {feature}
                      </div>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-2 text-amber-600 font-semibold group-hover:gap-3 transition-all">
                    Learn More
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">Need Help?</h2>
          <p className="text-amber-100 mb-8 text-lg">Contact our team to discuss which service is right for you.</p>
          <Link
            href="/contact"
            className="inline-block px-8 py-3 bg-white text-amber-900 font-bold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Get in Touch
          </Link>
        </div>
      </div>
    </div>
  );
}
