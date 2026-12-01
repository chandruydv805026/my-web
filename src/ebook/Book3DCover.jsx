import React from 'react';

/**
 * Fast, crisp book cover renderer with neutral warm-paper background.
 * Eliminates colored category flashes before the real cover image loads.
 */
export default function Book3DCover({
  book,
  size = 'card', // 'hero' | 'card' | 'modal' | 'thumb'
  onClick,
  className = ''
}) {
  if (!book) return null;

  const dimensions = {
    hero: 'w-[220px] sm:w-[260px] aspect-[3/4]',
    modal: 'w-[195px] sm:w-[225px] aspect-[3/4]',
    card: 'w-[170px] sm:w-[190px] aspect-[3/4]',
    thumb: 'w-[64px] aspect-[3/4]'
  };

  const isThumb = size === 'thumb';
  const hasImage = Boolean(book.coverImage);

  return (
    <div
      onClick={onClick}
      className={`inline-block select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        className={`relative rounded-xl overflow-hidden border border-stone-200/90 shadow-sm transition-transform duration-200 ${
          onClick ? 'hover:-translate-y-0.5' : ''
        } ${hasImage ? 'bg-[#F3F1EC]' : 'bg-[#0F172A]'} ${dimensions[size]}`}
      >
        {hasImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            loading="eager"
            decoding="async"
            fetchPriority={size === 'hero' || size === 'modal' ? 'high' : 'auto'}
            className="w-full h-full object-cover block"
          />
        ) : (
          <div className={`h-full flex flex-col justify-between ${isThumb ? 'p-2' : 'p-5'}`}>
            {!isThumb && (
              <span className="font-mono-meta text-[9px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                {book.category || 'Digital Edition'}
              </span>
            )}
            <h3
              className={`font-serif-editorial font-semibold text-white leading-tight ${
                isThumb ? 'text-[9px]' : 'text-lg sm:text-xl'
              }`}
            >
              {book.title}
            </h3>
            {!isThumb && (
              <span className="text-[11px] text-stone-300 truncate">
                {book.author || 'RatuFresh Press'}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
