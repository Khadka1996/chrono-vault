'use client';

import Link from 'next/link';

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-12">
          <Link href="/" className="text-amber-600 hover:text-amber-700 font-semibold mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Cookie Policy
          </h1>
          <p className="text-amber-800">Last updated: March 2026</p>
        </div>

        <div className="bg-white rounded-xl p-8 md:p-12 border border-amber-200 prose prose-amber max-w-none">
          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">What Are Cookies?</h2>
          <p className="text-amber-900 leading-relaxed">
            Cookies are small text files that are stored on your device when you visit our website. They help us recognize you when you return and remember your preferences.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">Types of Cookies We Use</h2>
          
          <h3 className="text-xl font-bold text-amber-950 mt-6 mb-3">Essential Cookies</h3>
          <p className="text-amber-900 leading-relaxed">
            These cookies are necessary for the website to function properly. They enable you to navigate our site and use essential features like authentication and security.
          </p>

          <h3 className="text-xl font-bold text-amber-950 mt-6 mb-3">Performance Cookies</h3>
          <p className="text-amber-900 leading-relaxed">
            These cookies collect information about how you use our website, such as which pages you visit most often and whether you receive error messages. This information helps us improve the user experience.
          </p>

          <h3 className="text-xl font-bold text-amber-950 mt-6 mb-3">Functional Cookies</h3>
          <p className="text-amber-900 leading-relaxed">
            These cookies remember choices you've made to provide a more personalized experience, such as language preferences and search history.
          </p>

          <h3 className="text-xl font-bold text-amber-950 mt-6 mb-3">Marketing Cookies</h3>
          <p className="text-amber-900 leading-relaxed">
            These cookies are used to track your browsing habits and display relevant advertisements. We only use these with your consent.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">Third-Party Cookies</h2>
          <p className="text-amber-900 leading-relaxed">
            We may allow third-party service providers to place cookies on your device for analytics, advertising, and payment processing purposes. These cookies are governed by the third party's privacy policy.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">How to Control Cookies</h2>
          <p className="text-amber-900 leading-relaxed">
            You have the right to decide whether to accept or reject non-essential cookies. You can control cookie preferences through:
          </p>
          <ul className="text-amber-900 space-y-2 ml-6">
            <li>• Browser settings - Most browsers allow you to refuse cookies and alert you when a cookie is being sent</li>
            <li>• Cookie management tools - Many websites offer cookie management options</li>
            <li>• Browser extensions - Third-party tools can help you manage cookies</li>
            <li>• Opt-out mechanisms - We provide options to opt-out of certain marketing cookies</li>
          </ul>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">Impact of Disabling Cookies</h2>
          <p className="text-amber-900 leading-relaxed">
            Please note that disabling certain essential cookies may impact your ability to use all the features of our website properly. Performance and functional features may be limited.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">Updates to This Policy</h2>
          <p className="text-amber-900 leading-relaxed">
            We may update this Cookie Policy from time to time to reflect changes in our cookie practices or for other operational, legal, or regulatory reasons. We will notify you of any significant changes.
          </p>

          <h2 className="text-2xl font-bold text-amber-950 mt-8 mb-4">Contact Us</h2>
          <p className="text-amber-900 leading-relaxed">
            If you have any questions about our use of cookies, please contact us at:
          </p>
          <p className="text-amber-900 font-semibold">
            privacy@chronovault.com
          </p>
        </div>
      </div>
    </div>
  );
}
