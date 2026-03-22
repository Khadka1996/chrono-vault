'use client';

import Link from 'next/link';
import { Award, Heart, Globe, Users, Zap, Shield } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      icon: Award,
      title: 'Authenticity',
      description: 'Every item is verified and certified by experts to ensure genuine quality and historical significance.'
    },
    {
      icon: Heart,
      title: 'Passion',
      description: 'We share a deep passion for history, culture, and the stories behind each treasured artifact.'
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Connecting collectors worldwide, bringing rare treasures from every corner of the globe.'
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Building a vibrant community of collectors, enthusiasts, and experts who appreciate timeless pieces.'
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'Leveraging technology to make collecting accessible, transparent, and enjoyable for everyone.'
    },
    {
      icon: Shield,
      title: 'Trust',
      description: 'Your security and satisfaction are our highest priorities. Every transaction is protected and guaranteed.'
    }
  ];

  const timeline = [
    {
      year: '2024',
      title: 'ChronoVault Founded',
      description: 'Started with a vision to revolutionize how people collect and trade timeless treasures.'
    },
    {
      year: '2024',
      title: 'First 1000 Items Listed',
      description: 'Successfully onboarded collectors from 15+ countries with diverse collections.'
    },
    {
      year: '2025',
      title: 'Advanced Verification System',
      description: 'Implemented AI-powered authentication and expert verification for all listings.'
    },
    {
      year: '2026',
      title: 'Global Expansion',
      description: 'Now serving collectors across 50+ countries with specialized categories and local support.'
    }
  ];

  const team = [
    {
      name: 'Sarah Mitchell',
      role: 'Founder & CEO',
      expertise: 'Numismatics & Ancient Artifacts'
    },
    {
      name: 'James Chen',
      role: 'Chief Curator',
      expertise: 'Medieval & Renaissance History'
    },
    {
      name: 'Emma Rodriguez',
      role: 'Head of Authentication',
      expertise: 'Gemology & Jewelry Appraisal'
    },
    {
      name: 'David Williams',
      role: 'Community Manager',
      expertise: 'Collector Relations & Support'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      {/* Hero Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl mb-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-6">
            About ChronoVault
          </h1>
          <p className="text-xl md:text-2xl text-amber-800 max-w-3xl mx-auto">
            Discovering the stories behind timeless treasures since 2024
          </p>
        </div>

        {/* Mission Statement */}
        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 shadow-lg mb-16">
          <h2 className="text-3xl font-serif font-bold mb-4">Our Mission</h2>
          <p className="text-lg text-amber-100 mb-4">
            ChronoVault is dedicated to connecting collectors, historians, and enthusiasts with authentic, rare, and historically significant artifacts from around the world. We believe that timeless treasures tell stories that deserve to be preserved, appreciated, and shared.
          </p>
          <p className="text-lg text-amber-100">
            Our platform provides a secure, transparent, and trustworthy marketplace where buyers and sellers can discover, exchange, and celebrate the beauty and significance of antiques, coins, jewelry, and cultural artifacts.
          </p>
        </div>

        {/* Values Grid */}
        <div className="mb-20">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-12 text-center">Our Core Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div key={index} className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg transition-shadow border border-amber-100">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center mb-4">
                    <Icon size={24} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-amber-950 mb-3">{value.title}</h3>
                  <p className="text-amber-700">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="bg-amber-50 py-16 mb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-12 text-center">Our Journey</h2>
          <div className="space-y-8">
            {timeline.map((event, index) => (
              <div key={index} className="flex gap-6 md:gap-8">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                    {index + 1}
                  </div>
                  {index < timeline.length - 1 && (
                    <div className="w-1 h-20 bg-gradient-to-b from-amber-400 to-amber-200 mt-2"></div>
                  )}
                </div>
                <div className="pb-8 flex-1">
                  <h3 className="text-2xl font-serif font-bold text-amber-950">{event.year}</h3>
                  <p className="text-lg font-semibold text-amber-800 mb-2">{event.title}</p>
                  <p className="text-amber-700">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl mb-20">
        <h2 className="text-3xl font-serif font-bold text-amber-950 mb-12 text-center">Meet Our Team</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {team.map((member, index) => (
            <div key={index} className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all border border-amber-100">
              <div className="h-40 bg-gradient-to-br from-amber-600 to-amber-500"></div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-amber-950">{member.name}</h3>
                <p className="text-sm font-semibold text-amber-600 mb-2">{member.role}</p>
                <p className="text-sm text-amber-700">{member.expertise}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white py-16 rounded-2xl mb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <h2 className="text-3xl font-serif font-bold mb-8">Why Choose ChronoVault?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Shield size={20} /> Verified Authenticity
              </h3>
              <p className="text-amber-100">Every item undergoes rigorous verification by certified experts to ensure complete authenticity and value.</p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Users size={20} /> Expert Community
              </h3>
              <p className="text-amber-100">Join thousands of collectors and experts who share your passion for timeless treasures.</p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Globe size={20} /> Global Marketplace
              </h3>
              <p className="text-amber-100">Access a worldwide collection of rare items with secure shipping and international support.</p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Heart size={20} /> Collector-First
              </h3>
              <p className="text-amber-100">Our platform is built by collectors for collectors, prioritizing your needs and interests.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center">
        <h2 className="text-3xl font-serif font-bold text-amber-950 mb-6">Ready to Start Your Collection?</h2>
        <p className="text-lg text-amber-800 mb-8">Explore thousands of authenticated treasures from around the world.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/collections"
            className="px-8 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold rounded-lg transition-all shadow-md hover:shadow-lg min-h-[52px] flex items-center justify-center"
          >
            Browse Collections
          </Link>
          <Link
            href="/category/coins"
            className="px-8 py-3 border-2 border-amber-600 text-amber-950 font-bold rounded-lg hover:bg-amber-50 transition-all min-h-[52px] flex items-center justify-center"
          >
            Explore Coins
          </Link>
        </div>
      </div>

      {/* Contact Section */}
      <div className="mt-20 pt-12 border-t border-amber-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <h2 className="text-2xl font-serif font-bold text-amber-950 mb-8 text-center">Get In Touch</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <h3 className="font-bold text-amber-950 mb-2">Email</h3>
              <a href="mailto:info@chronovault.com" className="text-amber-600 hover:text-amber-700 font-medium">
                info@chronovault.com
              </a>
            </div>
            <div>
              <h3 className="font-bold text-amber-950 mb-2">Support</h3>
              <a href="mailto:support@chronovault.com" className="text-amber-600 hover:text-amber-700 font-medium">
                support@chronovault.com
              </a>
            </div>
            <div>
              <h3 className="font-bold text-amber-950 mb-2">Location</h3>
              <p className="text-amber-700">Worldwide Platform • EST 2024</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
