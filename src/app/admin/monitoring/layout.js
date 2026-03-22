// src/app/admin/monitoring/layout.js
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Activity, TrendingUp, Zap, LineChart as LineChartIcon } from 'lucide-react';

export default function MonitoringLayout({ children }) {
  const pathname = usePathname();

  const isActive = (path) => pathname.includes(path);

  const navItems = [
    {
      href: '/admin/monitoring/routes',
      label: 'Routes',
      icon: <Zap className="w-4 h-4" />,
    },
    {
      href: '/admin/monitoring/activity',
      label: 'Activity',
      icon: <Activity className="w-4 h-4" />,
    },
  ];

  return (
    <div>
      {/* Monitoring Sub-Navigation */}
      <div className="sticky top-[73px] z-20 bg-black/80 backdrop-blur-xl border-b border-red-700/20">
        <div className="px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-4 overflow-x-auto py-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  isActive(item.href)
                    ? 'bg-red-600 text-white'
                    : 'text-red-300 hover:bg-red-600/20'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}
