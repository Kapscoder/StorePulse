import React, { useId, useState } from 'react';

interface Props {
  value: number | null;
  onChange?: (val: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-7 h-7',
};

const STAR_PATH =
  'M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z';

const StarRating: React.FC<Props> = ({ value, onChange, readOnly = false, size = 'md' }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const baseId = useId();
  const display = hovered ?? value ?? 0;

  return (
    <div
      className="inline-flex items-center gap-1"
      role={readOnly ? 'img' : 'radiogroup'}
      aria-label={readOnly ? `Rated ${value ?? 0} out of 5 stars` : 'Select star rating'}
      onMouseLeave={() => !readOnly && setHovered(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercent = Math.max(0, Math.min(1, display - (star - 1))) * 100;
        const gradId = `${baseId}-star-${star}`;
        const isActive = fillPercent > 0;

        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => !readOnly && setHovered(star)}
            className={`relative p-0.5 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 transition-transform duration-150 ${
              readOnly
                ? 'cursor-default'
                : 'cursor-pointer hover:scale-115 active:scale-95'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`${sizes[size]} ${isActive ? 'drop-shadow-[0_1px_2px_rgba(245,158,11,0.35)]' : ''}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset={`${fillPercent}%`} stopColor="#f59e0b" />
                  <stop offset={`${fillPercent}%`} stopColor="#e2e8f0" />
                </linearGradient>
              </defs>
              <path
                d={STAR_PATH}
                fill={`url(#${gradId})`}
                stroke={isActive ? '#d97706' : '#cbd5e1'}
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
