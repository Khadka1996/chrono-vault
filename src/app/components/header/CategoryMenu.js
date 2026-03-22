// coincollection/src/app/components/header/CategoryMenu.js
'use client';

import { ChevronDown, Coins, Gem, Scroll, Castle, Crown, Landmark, Globe } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

const categories = [
  {
    icon: <Coins size={20} />,
    name: 'Coins & Currency',
    color: 'from-amber-500 to-amber-600',
    subcategories: [
      { name: 'Ancient Coins', count: 1243 },
      { name: 'Medieval Coins', count: 876 },
      { name: 'World Coins', count: 4567 },
      { name: 'Paper Money', count: 892 },
      { name: 'Gold Coins', count: 543 },
      { name: 'Silver Coins', count: 987 },
    ],
  },
  {
    icon: <Gem size={20} />,
    name: 'Jewelry & Gems',
    color: 'from-purple-500 to-purple-600',
    subcategories: [
      { name: 'Antique Jewelry', count: 432 },
      { name: 'Precious Stones', count: 321 },
      { name: 'Vintage Watches', count: 654 },
      { name: 'Royal Jewelry', count: 89 },
    ],
  },
  {
    icon: <Scroll size={20} />,
    name: 'Artifacts',
    color: 'from-emerald-500 to-emerald-600',
    subcategories: [
      { name: 'Ancient Artifacts', count: 654 },
      { name: 'Historical Documents', count: 234 },
      { name: 'Military Memorabilia', count: 543 },
      { name: 'Archaeological Finds', count: 187 },
    ],
  },
  {
    icon: <Castle size={20} />,
    name: 'Vintage & Antiques',
    color: 'from-blue-500 to-blue-600',
    subcategories: [
      { name: 'Furniture', count: 432 },
      { name: 'Porcelain & Glass', count: 321 },
      { name: 'Art & Paintings', count: 654 },
      { name: 'Collectibles', count: 987 },
    ],
  },
];

export default function CategoryMenu({ mobile = false }) {
  const [open, setOpen] = useState(false);

  if (mobile) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-amber-100 mb-4">Shop Categories</h3>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/category/${category.name.toLowerCase().replace(/ /g, '-')}`}
              className="group"
            >
              <div className={`p-4 rounded-xl bg-gradient-to-br ${category.color} border-2 border-transparent group-hover:border-amber-300/30 transition-all`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-white/10 rounded-lg">
                    {category.icon}
                  </div>
                  <h4 className="font-semibold text-white">{category.name}</h4>
                </div>
                <p className="text-sm text-white/80">
                  {category.subcategories.reduce((sum, sub) => sum + sub.count, 0).toLocaleString()} items
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-700/50 to-amber-800/50 hover:from-amber-700 hover:to-amber-800 rounded-xl font-medium transition-all border border-amber-700/50 hover:border-amber-600/50 shadow-lg"
      >
        <span className="flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          Categories
        </span>
        <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-2 w-80 bg-gradient-to-b from-amber-900 to-amber-950 rounded-2xl shadow-2xl border border-amber-700/50 overflow-hidden z-50">
            <div className="p-4 border-b border-amber-800/50">
              <h3 className="text-lg font-semibold text-amber-100">Browse Collections</h3>
              <p className="text-sm text-amber-400 mt-1">Expert-curated categories</p>
            </div>
            
            <div className="p-2">
              {categories.map((category) => (
                <div key={category.name} className="group">
                  <Link
                    href={`/category/${category.name.toLowerCase().replace(/ /g, '-')}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-amber-800/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-gradient-to-br ${category.color}`}>
                        {category.icon}
                      </div>
                      <div>
                        <h4 className="font-medium text-amber-100">{category.name}</h4>
                        <p className="text-xs text-amber-500">
                          {category.subcategories.length} subcategories
                        </p>
                      </div>
                    </div>
                    <ChevronDown size={16} className="text-amber-600 group-hover:text-amber-500 transform -rotate-90" />
                  </Link>
                  
                  {/* Nested subcategories */}
                  <div className="hidden group-hover:block absolute left-full top-0 ml-2 w-64 bg-amber-900 rounded-xl shadow-2xl border border-amber-700/50 z-50">
                    <div className="p-3">
                      {category.subcategories.map((sub) => (
                        <Link
                          key={sub.name}
                          href={`/subcategory/${sub.name.toLowerCase().replace(/ /g, '-')}`}
                          className="flex items-center justify-between p-2.5 rounded-lg hover:bg-amber-800/50 transition-colors"
                        >
                          <span className="text-sm text-amber-200">{sub.name}</span>
                          <span className="text-xs bg-amber-800/50 px-2 py-1 rounded-full">
                            {sub.count.toLocaleString()}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-amber-800/50 bg-amber-900/30">
              <Link
                href="/categories"
                className="flex items-center justify-center gap-2 text-amber-300 hover:text-amber-200 transition-colors font-medium"
              >
                <Globe size={16} />
                View All Categories
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}