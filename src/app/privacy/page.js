'use client';

import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Privacy Policy
          </h1>
          <p className="text-amber-800">Last updated: March 2026</p>
        </div>

        <div className="bg-white rounded-xl p-8 md:p-12 border border-amber-200 prose prose-amber max-w-none">
          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">Introduction</h2>
          <p className="text-amber-900 leading-relaxed">
            ChronoVault ("we," "us," "our," or "Company") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and otherwise process your personal information in connection with our websites, mobile applications, and services (collectively, the "Services").
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">1. Information We Collect</h2>
          <p className="text-amber-900 leading-relaxed">
            We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us. This includes:
          </p>
          <ul className="text-amber-900 space-y-2 ml-6">
            <li>• Contact information (name, email address, phone number)</li>
            <li>• Account credentials (username, password)</li>
            <li>• Billing and shipping addresses</li>
            <li>• Payment information</li>
            <li>• Information about items you buy or sell</li>
            <li>• Communications with us</li>
          </ul>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">2. How We Use Your Information</h2>
          <p className="text-amber-900 leading-relaxed">
            We use your information to:
          </p>
          <ul className="text-amber-900 space-y-2 ml-6">
            <li>• Provide, maintain, and improve our Services</li>
            <li>• Process transactions and send transaction confirmations</li>
            <li>• Authenticate items and verify authenticity</li>
            <li>• Send promotional communications (with your consent)</li>
            <li>• Comply with legal obligations</li>
            <li>• Prevent fraud and ensure security</li>
            <li>• Respond to your inquiries</li>
          </ul>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">3. Information Sharing</h2>
          <p className="text-amber-900 leading-relaxed">
            We may share your information with:
          </p>
          <ul className="text-amber-900 space-y-2 ml-6">
            <li>• Service providers who assist in our operations</li>
            <li>• Payment processors and financial institutions</li>
            <li>• Shipping carriers for delivery purposes</li>
            <li>• Law enforcement when required by law</li>
            <li>• Business partners with your consent</li>
          </ul>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">4. Data Security</h2>
          <p className="text-amber-900 leading-relaxed">
            We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. This includes encryption, secure servers, and regular security assessments.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">5. Your Rights</h2>
          <p className="text-amber-900 leading-relaxed">
            You have the right to access, correct, or delete your personal information. You may also opt out of certain communications or request data portability as permitted by law.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">6. Cookies</h2>
          <p className="text-amber-900 leading-relaxed">
            We use cookies to enhance your experience, analyze usage, and remember your preferences. You can control cookie settings in your browser.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">7. Children's Privacy</h2>
          <p className="text-amber-900 leading-relaxed">
            Our Services are not intended for individuals under 18 years old. We do not knowingly collect personal information from children.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">8. Changes to This Policy</h2>
          <p className="text-amber-900 leading-relaxed">
            We may update this Privacy Policy periodically. We will notify you of any material changes by posting the updated policy on our website.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">9. Contact Us</h2>
          <p className="text-amber-900 leading-relaxed">
            If you have questions about this Privacy Policy or our privacy practices, please contact us at:
          </p>
          <p className="text-amber-900 font-semibold">
            privacy@chronovault.com
          </p>
        </div>
      </div>
    </div>
  );
}
