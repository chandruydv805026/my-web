import React from 'react';

/**
 * Bespoke Studio-Grade 3D Hardcover Book Renderer
 * Features rich gradient palettes, editorial SVG geometry art,
 * foil typography, embossed spine lighting, and 3D paper page edges.
 */

const CATEGORY_THEMES = {
  'Business & Strategy': {
    bgFrom: '#0F172A',
    bgVia: '#1E293B',
    bgTo: '#020617',
    foil: '#FCD34D',
    glow: 'rgba(245, 158, 11, 0.35)',
    pattern: 'orbital'
  },
  'AI & Future Tech': {
    bgFrom: '#0C1E3E',
    bgVia: '#1D4ED8',
    bgTo: '#090F24',
    foil: '#7DD3FC',
    glow: 'rgba(56, 189, 248, 0.35)',
    pattern: 'nodes'
  },
  'Productivity': {
    bgFrom: '#064E3B',
    bgVia: '#047857',
    bgTo: '#022C22',
    foil: '#A7F3D0',
    glow: 'rgba(16, 185, 129, 0.35)',
    pattern: 'arch'
  },
  'Wealth & Finance': {
    bgFrom: '#451A03',
    bgVia: '#92400E',
    bgTo: '#1C0A00',
    foil: '#FDE68A',
    glow: 'rgba(217, 119, 6, 0.38)',
    pattern: 'pillars'
  },
  'Design & Craft': {
    bgFrom: '#2E1065',
    bgVia: '#6D28D9',
    bgTo: '#14062E',
    foil: '#DDD6FE',
    glow: 'rgba(139, 92, 246, 0.38)',
    pattern: 'bauhaus'
  },
  'Self-Mastery': {
    bgFrom: '#4C0519',
    bgVia: '#9F1239',
    bgTo: '#1F020B',
    foil: '#FECDD3',
    glow: 'rgba(244, 63, 94, 0.35)',
    pattern: 'horizon'
  }
};

function CoverVectorArt({ pattern = 'orbital', foil = '#FCD34D' }) {
  if (pattern === 'nodes') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full opacity-35" fill="none">
        <circle cx="120" cy="120" r="85" stroke={foil} strokeWidth="0.75" strokeDasharray="4 4" />
        <circle cx="120" cy="120" r="52" stroke={foil} strokeWidth="1" />
        <path d="M120 20 V220 M20 120 H220 M48 48 L192 192 M192 48 L48 192" stroke={foil} strokeWidth="0.5" opacity="0.55" />
        <circle cx="120" cy="68" r="4" fill={foil} />
        <circle cx="172" cy="120" r="4" fill={foil} />
        <circle cx="68" cy="120" r="4" fill={foil} />
        <circle cx="120" cy="172" r="4" fill={foil} />
      </svg>
    );
  }
  if (pattern === 'arch') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full opacity-35" fill="none">
        <path d="M40 220 V110 A80 80 0 0 1 200 110 V220" stroke={foil} strokeWidth="1.2" />
        <path d="M68 220 V115 A52 52 0 0 1 172 115 V220" stroke={foil} strokeWidth="0.9" opacity="0.75" />
        <path d="M96 220 V120 A24 24 0 0 1 144 120 V220" stroke={foil} strokeWidth="0.9" opacity="0.6" />
        <circle cx="120" cy="115" r="7" fill={foil} />
      </svg>
    );
  }
  if (pattern === 'pillars') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full opacity-35" fill="none">
        <rect x="42" y="120" width="26" height="90" stroke={foil} strokeWidth="1.1" />
        <rect x="86" y="85" width="26" height="125" stroke={foil} strokeWidth="1.1" />
        <rect x="130" y="55" width="26" height="155" stroke={foil} strokeWidth="1.1" fill={foil} fillOpacity="0.12" />
        <rect x="174" y="30" width="26" height="180" stroke={foil} strokeWidth="1.3" />
        <path d="M35 120 L195 25" stroke={foil} strokeWidth="1" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (pattern === 'bauhaus') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full opacity-35" fill="none">
        <circle cx="145" cy="95" r="58" stroke={foil} strokeWidth="1.2" />
        <rect x="42" y="88" width="95" height="95" stroke={foil} strokeWidth="1" />
        <circle cx="90" cy="135" r="24" fill={foil} fillOpacity="0.2" stroke={foil} strokeWidth="1" />
      </svg>
    );
  }
  if (pattern === 'horizon') {
    return (
      <svg viewBox="0 0 240 240" className="w-full h-full opacity-40" fill="none">
        <path d="M20 155 Q120 95 220 155" stroke={foil} strokeWidth="1.2" />
        <path d="M20 175 Q120 115 220 175" stroke={foil} strokeWidth="0.9" opacity="0.65" />
        <circle cx="120" cy="95" r="34" stroke={foil} strokeWidth="1.3" fill={foil} fillOpacity="0.14" />
        <path d="M120 25 V50 M68 48 L85 65 M172 48 L155 65" stroke={foil} strokeWidth="1" />
      </svg>
    );
  }
  // Default: Golden Orbital / Stripe Press Geometry
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full opacity-40" fill="none">
      <circle cx="135" cy="115" r="82" stroke={foil} strokeWidth="0.9" />
      <circle cx="135" cy="115" r="56" stroke={foil} strokeWidth="0.9" strokeDasharray="5 4" />
      <ellipse cx="135" cy="115" rx="95" ry="34" transform="rotate(-24 135 115)" stroke={foil} strokeWidth="1" />
      <circle cx="135" cy="115" r="8" fill={foil} />
    </svg>
  );
}

export default function Book3DCover({
  book,
  size = 'card', // 'hero' | 'card' | 'modal' | 'thumb'
  onClick,
  className = ''
}) {
  if (!book) return null;

  const theme = CATEGORY_THEMES[book.category] || {
    bgFrom: book.accentColor || '#0F172A',
    bgVia: book.accentColor || '#1E293B',
    bgTo: '#020617',
    foil: '#FDE68A',
    pattern: 'orbital'
  };

  const dimensions = {
    hero: 'w-[245px] sm:w-[285px] aspect-[3/4.15]',
    modal: 'w-[215px] sm:w-[240px] aspect-[3/4.15]',
    card: 'w-[178px] sm:w-[196px] aspect-[3/4.15]',
    thumb: 'w-[68px] aspect-[3/4.15]'
  };

  const titleSizes = {
    hero: 'text-2xl sm:text-[29px] leading-[1.06]',
    modal: 'text-xl sm:text-2xl leading-[1.08]',
    card: 'text-lg sm:text-[20px] leading-[1.1]',
    thumb: 'text-[9px] leading-tight'
  };

  const isThumb = size === 'thumb';

  return (
    <div
      onClick={onClick}
      className={`book-stage inline-block select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        className={`book-3d relative rounded-r-md rounded-l-[3px] overflow-hidden ${dimensions[size]}`}
        style={{
          background: `linear-gradient(155deg, ${theme.bgFrom} 0%, ${theme.bgVia} 54%, ${theme.bgTo} 100%)`
        }}
      >
        {/* Subtle Luminous Top Glow */}
        <div
          className="absolute -top-12 -right-12 w-44 h-44 rounded-full blur-2xl opacity-55 pointer-events-none"
          style={{ backgroundColor: theme.foil }}
        />

        {/* Cover Art / Uploaded Cloudinary Photo */}
        {book.coverImage && (
          <img
            src={book.coverImage}
            alt={book.title}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover ${
              book.hideOverlayText
                ? 'opacity-100'
                : 'opacity-55 scale-105'
            }`}
          />
        )}

        {/* Readability Scrim (Skipped when user uploaded full pre-designed graphic cover) */}
        {!book.hideOverlayText && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `linear-gradient(160deg, ${theme.bgFrom}b8 0%, ${theme.bgVia}94 48%, ${theme.bgTo}ee 100%)`
            }}
          />
        )}

        {/* Crisp Vector Geometry Artwork */}
        {!isThumb && !book.hideOverlayText && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[88%] h-[88%] translate-x-4 translate-y-2">
              <CoverVectorArt pattern={theme.pattern} foil={theme.foil} />
            </div>
          </div>
        )}

        {/* Spine Groove & Foil Glare */}
        <div className="book-spine-highlight absolute inset-0 pointer-events-none z-20" />
        <div className="book-foil-glare absolute inset-0 pointer-events-none z-20" />

        {/* Right Side Layered Paper Pages Thickness Edge */}
        {!isThumb && (
          <div className="book-page-edges absolute top-[3px] bottom-[3px] right-0 w-[6px] opacity-95 z-20 rounded-r-[2px] border-l border-black/30" />
        )}

        {/* Inset Hairline Metallic Border */}
        {!isThumb && !book.hideOverlayText && (
          <div
            className="absolute inset-[10px] sm:inset-[12px] right-[14px] rounded-[2px] pointer-events-none z-10 border"
            style={{ borderColor: `${theme.foil}45` }}
          />
        )}

        {/* Front Cover Typography (Only rendered when not hidden for full graphic cover) */}
        {!book.hideOverlayText && (
          <div
            className={`relative z-10 h-full flex flex-col justify-between ${
              isThumb ? 'p-2' : 'p-4 sm:p-5 pr-5 sm:pr-6'
            }`}
          >
          {/* Top Imprint & Tag */}
          <div>
            {!isThumb && (
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="font-mono-meta text-[8px] sm:text-[9px] uppercase tracking-[0.22em] font-semibold"
                  style={{ color: theme.foil }}
                >
                  RatuFresh Press
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/15 backdrop-blur-xs font-mono-meta text-[7.5px] text-white uppercase tracking-wider font-semibold">
                  Free PDF
                </span>
              </div>
            )}
            {!isThumb && (
              <p className="font-mono-meta text-[8px] sm:text-[9px] uppercase tracking-[0.16em] text-white/75 truncate">
                {book.category || 'Digital Edition'}
              </p>
            )}
          </div>

          {/* Center Book Title & Foil Divider */}
          <div className="my-auto py-1">
            <h3
              className={`font-serif-editorial font-semibold text-white tracking-tight drop-shadow-sm ${titleSizes[size]}`}
            >
              {book.title}
            </h3>
            {!isThumb && book.subtitle && size === 'hero' && (
              <p className="mt-2 text-[11px] sm:text-xs text-white/80 font-light line-clamp-2 leading-relaxed">
                {book.subtitle}
              </p>
            )}
            {!isThumb && (
              <div
                className="w-10 h-[2px] mt-3 rounded-full"
                style={{ backgroundColor: theme.foil }}
              />
            )}
          </div>

          {/* Bottom Author & Page Count */}
          <div className="flex items-end justify-between gap-2 pt-1">
            <div className="min-w-0">
              {!isThumb && (
                <span className="block text-[8px] uppercase tracking-[0.18em] text-white/60 font-mono-meta">
                  Edition by
                </span>
              )}
              <span
                className={`block font-semibold text-white truncate ${
                  isThumb ? 'text-[7px]' : 'text-[11px] sm:text-xs tracking-wide'
                }`}
              >
                {book.author || 'RatuFresh'}
              </span>
            </div>
            {!isThumb && (
              <span
                className="font-mono-meta text-[8.5px] uppercase tracking-widest flex-shrink-0 font-semibold"
                style={{ color: theme.foil }}
              >
                {book.pageCount || 96}p
              </span>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
