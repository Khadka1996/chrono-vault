'use client';

import Link from 'next/link';

export default function CategoriesSection({ categories }) {
  if (categories.length === 0) return null;

  return (
    <section className="px-4 md:px-6 pb-12">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-white mb-6">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat._id || cat.id}
              href={`/products?category=${cat._id || cat.id}`}
              className="p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg hover:bg-amber-900/40 transition-all text-center"
            >
              <p className="text-amber-300 font-semibold text-sm md:text-base">{cat.name || cat.title}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
