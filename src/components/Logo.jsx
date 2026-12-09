import React from 'react';

// RepairHub mark from the Figma design: a blue rounded square with a white "R".
export function LogoMark({ size = 36, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center bg-brand text-white font-bold flex-shrink-0 ${className}`}
      style={{ width: size, height: size, borderRadius: size * 0.28, fontSize: size * 0.56, lineHeight: 1 }}
      aria-hidden="true"
    >
      R
    </span>
  );
}

export default function Logo({ size = 36, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="text-ink font-medium" style={{ fontSize: size * 0.62 }}>RepairHub</span>
    </span>
  );
}
