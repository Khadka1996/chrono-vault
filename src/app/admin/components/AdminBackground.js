'use client';

export default function AdminBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Honeycomb SVG Pattern */}
      <svg
        className="w-full h-full opacity-5"
        viewBox="0 0 1200 1200"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="honeycomb"
            x="0"
            y="0"
            width="100"
            height="100"
            patternUnits="userSpaceOnUse"
          >
            {/* Hexagon 1 */}
            <polygon
              points="50,15 93,40 93,90 50,115 7,90 7,40"
              fill="none"
              stroke="#dc2626"
              strokeWidth="1"
            />
            {/* Hexagon 2 */}
            <polygon
              points="50,115 93,140 93,190 50,215 7,190 7,140"
              fill="none"
              stroke="#dc2626"
              strokeWidth="1"
            />
            {/* Hexagon 3 */}
            <polygon
              points="150,15 193,40 193,90 150,115 107,90 107,40"
              fill="none"
              stroke="#dc2626"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="1200" height="1200" fill="url(#honeycomb)" />
      </svg>

      {/* Gradient Overlay - Top Left */}
      <div className="absolute -top-40 -left-40 w-80 h-80 bg-red-600/10 rounded-full blur-3xl opacity-20 pointer-events-none" />

      {/* Gradient Overlay - Bottom Right */}
      <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-red-900/10 rounded-full blur-3xl opacity-20 pointer-events-none" />
    </div>
  );
}
