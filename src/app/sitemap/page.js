'use client';

import Link from 'next/link';

export default function SitemapPage() {
  const sections = [
    {
      title: 'Main Pages',
      links: [
        { name: 'Home', href: '/' },
        { name: 'Collections', href: '/collections' },
        { name: 'About Us', href: '/about' },
        { name: 'Contact', href: '/contact' }
      ]
    },
    {
      title: 'Browse by Category',
      links: [
        { name: 'All Collections', href: '/category/coins' },
        { name: 'Coins', href: '/category/coins' },
        { name: 'Jewelry', href: '/category/jewelry' },
        { name: 'Artifacts', href: '/category/artifacts' }
      ]
    },
    {
      title: 'Services',
      links: [
        { name: 'All Services', href: '/services' },
        { name: 'Authentication', href: '/services/authentication' },
        { name: 'Expert Appraisal', href: '/services/appraisal' },
        { name: 'Secure Shipping', href: '/services/shipping' },
        { name: 'Restoration', href: '/services/restoration' },
        { name: 'Insurance', href: '/services/insurance' },
        { name: 'Consignment', href: '/services/consignment' }
      ]
    },
    {
      title: 'Company',
      links: [
        { name: 'Our Mission', href: '/mission' },
        { name: 'Trust & Safety', href: '/trust' },
        { name: 'Press & Media', href: '/press' },
        { name: 'Careers', href: '/careers' }
      ]
    },
    {
      title: 'User Account',
      links: [
        { name: 'My Wishlist', href: '/wishlist' },
        { name: 'My Collection', href: '/collections' },
        { name: 'My Orders', href: '/orders' },
        { name: 'My Profile', href: '/profile' }
      ]
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Terms of Service', href: '/terms' },
        { name: 'Cookie Policy', href: '/cookies' }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-white pt-12 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        <div className="mb-16 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-amber-950 mb-4">
            Sitemap
          </h1>
          <p className="text-xl text-amber-800">Navigate through all pages on ChronoVault</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {sections.map((section, idx) => (
            <div key={idx} className="bg-white rounded-xl p-6 border border-amber-200">
              <h2 className="text-xl font-bold text-amber-950 mb-4 pb-3 border-b border-amber-200">
                {section.title}
              </h2>
              <ul className="space-y-3">
                {section.links.map((link, i) => (
                  <li key={i}>
                    <Link
                      href={link.href}
                      className="text-amber-600 hover:text-amber-700 hover:underline font-medium transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Additional helpful resources */}
        <div className="bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-200">
          <h2 className="text-3xl font-serif font-bold text-amber-950 mb-6">Other Resources</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg p-4 border border-amber-200">
              <h3 className="font-bold text-amber-950 mb-3">Search</h3>
              <p className="text-amber-700 text-sm">Use our search feature to find specific items, categories, or information</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-amber-200">
              <h3 className="font-bold text-amber-950 mb-3">Help Center</h3>
              <p className="text-amber-700 text-sm">Find answers to frequently asked questions and get support</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-amber-200">
              <h3 className="font-bold text-amber-950 mb-3">Contact Us</h3>
              <p className="text-amber-700 text-sm">Get in touch with our team for any inquiries or assistance</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-amber-200">
              <h3 className="font-bold text-amber-950 mb-3">Blog</h3>
              <p className="text-amber-700 text-sm">Read articles and guides about collecting and antiques</p>
            </div>
          </div>
        </div>

        {/* Quick links section */}
        <div className="mt-12 text-center">
          <h2 className="text-2xl font-bold text-amber-950 mb-6">Popular Pages</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { name: 'Home', href: '/' },
              { name: 'Collections', href: '/collections' },
              { name: 'Services', href: '/services' },
              { name: 'About', href: '/about' },
              { name: 'Contact', href: '/contact' },
              { name: 'Privacy', href: '/privacy' }
            ].map((link, i) => (
              <Link
                key={i}
                href={link.href}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-semibold"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
