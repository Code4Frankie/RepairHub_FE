import React from 'react';

const Star = ({ filled, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="m12 2.8 2.8 5.9 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3.1 1.1-6.4L2.8 9.6l6.4-.9z"
      fill={filled ? '#C27103' : 'none'}
      stroke="#C27103"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

// Read-only row of 5 stars. `value` is 0 to 5 (rounded to the nearest whole star).
export default function Stars({ value = 0, size = 16 }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} filled={n <= rounded} size={size} />)}
    </span>
  );
}

// Tappable stars for choosing a rating.
export function StarPicker({ value, onChange, size = 34 }) {
  return (
    <span className="inline-flex gap-1.5" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n === 1 ? '' : 's'}`} onClick={() => onChange(n)}>
          <Star filled={n <= value} size={size} />
        </button>
      ))}
    </span>
  );
}
