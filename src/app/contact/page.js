'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="mb-12 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Contact Us
          </h1>
          <p className="text-2xl text-amber-800">We'd love to hear from you</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-8 shadow-md border border-amber-100">
            <h2 className="text-2xl font-bold text-amber-950 mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-900 font-semibold mb-2">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-amber-900 font-semibold mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-amber-900 font-semibold mb-2">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div>
                <label className="block text-amber-900 font-semibold mb-2">Subject</label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="How can we help?"
                />
              </div>
              <div>
                <label className="block text-amber-900 font-semibold mb-2">Message</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="5"
                  className="w-full px-4 py-3 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                  placeholder="Your message..."
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold rounded-lg transition-all"
              >
                Send Message
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 border border-amber-200">
              <div className="flex items-start gap-4">
                <Mail className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-amber-950 mb-2">Email Support</h3>
                  <a href="mailto:support@chronovault.com" className="text-amber-600 hover:text-amber-700 font-semibold">
                    support@chronovault.com
                  </a>
                  <p className="text-sm text-amber-700 mt-1">Response within 24 hours</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-amber-200">
              <div className="flex items-start gap-4">
                <Phone className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-amber-950 mb-2">Phone Support</h3>
                  <a href="tel:+18005551234" className="text-amber-600 hover:text-amber-700 font-semibold">
                    +1 (800) 555-1234
                  </a>
                  <p className="text-sm text-amber-700 mt-1">Mon-Fri, 9am-5pm EST</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-amber-200">
              <div className="flex items-start gap-4">
                <MapPin className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-amber-950 mb-2">Global Headquarters</h3>
                  <p className="text-amber-700">
                    123 Heritage Lane<br />
                    Antiqua, AC 12345 USA
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-amber-200">
              <div className="flex items-start gap-4">
                <Clock className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-amber-950 mb-2">24/7 Support</h3>
                  <p className="text-amber-700">
                    For urgent matters, chat with our support team anytime at support@chronovault.com
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ-like section */}
        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-200 mb-12">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-8">Common Contact Reasons</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: 'Authentication', email: 'authentication@chronovault.com' },
              { title: 'Appraisal Services', email: 'appraisal@chronovault.com' },
              { title: 'Shipping & Logistics', email: 'shipping@chronovault.com' },
              { title: 'Insurance Inquiries', email: 'insurance@chronovault.com' },
              { title: 'Consignment Program', email: 'consignment@chronovault.com' },
              { title: 'Press & Media', email: 'press@chronovault.com' }
            ].map((item, i) => (
              <a
                key={i}
                href={`mailto:${item.email}`}
                className="block p-4 bg-white rounded-lg border border-amber-200 hover:bg-amber-100/50 transition-colors"
              >
                <p className="font-bold text-amber-950 mb-1">{item.title}</p>
                <p className="text-sm text-amber-600">{item.email}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Response time */}
        <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-serif font-bold mb-4">We're Here to Help</h2>
          <p className="text-amber-100 text-lg mb-6">Whether you have questions about our services, need assistance with your account, or want to explore partnership opportunities, our team is ready to assist you.</p>
          <p className="text-amber-300 font-semibold">Average response time: Less than 2 hours during business hours</p>
        </div>
      </div>
    </div>
  );
}
