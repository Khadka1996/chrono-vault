'use client';

import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Terms of Service
          </h1>
          <p className="text-amber-800">Last updated: March 2026</p>
        </div>

        <div className="bg-white rounded-xl p-8 md:p-12 border border-amber-200 prose prose-amber max-w-none">
          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="text-amber-900 leading-relaxed">
            By accessing and using the ChronoVault website and services, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">2. Use License</h2>
          <p className="text-amber-900 leading-relaxed">
            Permission is granted to temporarily download one copy of the materials (information or software) on ChronoVault for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul className="text-amber-900 space-y-2 ml-6">
            <li>• Modify or copy the materials</li>
            <li>• Use the materials for any commercial purpose or for any public display</li>
            <li>• Attempt to decompile or reverse engineer any software contained on ChronoVault</li>
            <li>• Remove any copyright or other proprietary notations from the materials</li>
            <li>• Transfer the materials to another person or "mirror" the materials on any other server</li>
          </ul>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">3. Disclaimer</h2>
          <p className="text-amber-900 leading-relaxed">
            The materials on ChronoVault's website are provided on an 'as is' basis. ChronoVault makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">4. Limitations</h2>
          <p className="text-amber-900 leading-relaxed">
            In no event shall ChronoVault or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on ChronoVault.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">5. Accuracy of Materials</h2>
          <p className="text-amber-900 leading-relaxed">
            The materials appearing on ChronoVault's website could include technical, typographical, or photographic errors. ChronoVault does not warrant that any of the materials on its website are accurate, complete, or current. ChronoVault may make changes to the materials contained on its website at any time without notice.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">6. Links</h2>
          <p className="text-amber-900 leading-relaxed">
            ChronoVault has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by ChronoVault of the site. Use of any such linked website is at the user's own risk.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">7. Modifications</h2>
          <p className="text-amber-900 leading-relaxed">
            ChronoVault may revise these terms of service for its website at any time without notice. By using this website, you are agreeing to be bound by the then current version of these terms of service.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">8. Governing Law</h2>
          <p className="text-amber-900 leading-relaxed">
            These terms and conditions are governed by and construed in accordance with the laws of the United States, and you irrevocably submit to the exclusive jurisdiction of the courts in that location.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">9. User Responsibilities</h2>
          <p className="text-amber-900 leading-relaxed">
            Users are responsible for maintaining the confidentiality of their account information and password, and are fully responsible for all activities that occur under their account. You agree to:
          </p>
          <ul className="text-amber-900 space-y-2 ml-6">
            <li>• Use the service in compliance with all applicable laws</li>
            <li>• Not engage in fraud or misrepresentation</li>
            <li>• Not post prohibited or offensive content</li>
            <li>• Respect the intellectual property rights of others</li>
          </ul>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">10. Contact Information</h2>
          <p className="text-amber-900 leading-relaxed">
            If you have any questions about these terms, please contact us at:
          </p>
          <p className="text-amber-900 font-semibold">
            legal@chronovault.com
          </p>
        </div>
      </div>
    </div>
  );
}
