import React from 'react';
import type { CountryCode } from '../data/countryFormsRegistry';

interface CountryFlagProps {
  countryCode: CountryCode;
  className?: string;
  title?: string;
}

/**
 * Restrained local vector flag artwork with accurate proportions (10:6 for Bangladesh).
 * Purely decorative when accompanied by a visible country label; never uses emoji flags or official seals.
 */
export function CountryFlag({
  countryCode,
  className = 'w-8 h-5',
  title,
}: CountryFlagProps) {
  const ariaProps = title
    ? { role: 'img' as const, 'aria-label': title }
    : { 'aria-hidden': true as const };

  if (countryCode === 'BD') {
    return (
      <svg
        viewBox="0 0 50 30"
        className={`${className} rounded-[3px] shrink-0 overflow-hidden`}
        {...ariaProps}
      >
        <rect width="50" height="30" fill="#006A4E" />
        <circle cx="22.5" cy="15" r="10" fill="#F42A41" />
        <rect
          x="0.5"
          y="0.5"
          width="49"
          height="29"
          rx="2.5"
          fill="none"
          stroke="#182B29"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (countryCode === 'IN') {
    return (
      <svg
        viewBox="0 0 45 30"
        className={`${className} rounded-[3px] shrink-0 overflow-hidden`}
        {...ariaProps}
      >
        <rect width="45" height="10" fill="#FF9933" />
        <rect y="10" width="45" height="10" fill="#FFFFFF" />
        <rect y="20" width="45" height="10" fill="#138808" />
        <circle cx="22.5" cy="15" r="3.6" fill="none" stroke="#000080" strokeWidth="1" />
        <circle cx="22.5" cy="15" r="0.9" fill="#000080" />
        <rect
          x="0.5"
          y="0.5"
          width="44"
          height="29"
          rx="2.5"
          fill="none"
          stroke="#182B29"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (countryCode === 'US') {
    return (
      <svg
        viewBox="0 0 48 30"
        className={`${className} rounded-[3px] shrink-0 overflow-hidden`}
        {...ariaProps}
      >
        <rect width="48" height="30" fill="#FFFFFF" />
        {[0, 2, 4, 6, 8, 10, 12].map((idx) => (
          <rect
            key={idx}
            y={(idx * 30) / 13}
            width="48"
            height={30 / 13}
            fill="#B22234"
          />
        ))}
        <rect width="20" height={(7 * 30) / 13} fill="#3C3B6E" />
        <rect
          x="0.5"
          y="0.5"
          width="47"
          height="29"
          rx="2.5"
          fill="none"
          stroke="#182B29"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </svg>
    );
  }

  // SA
  return (
    <svg
      viewBox="0 0 45 30"
      className={`${className} rounded-[3px] shrink-0 overflow-hidden`}
      {...ariaProps}
    >
      <rect width="45" height="30" fill="#165B33" />
      <rect x="11" y="10" width="23" height="4" rx="1.5" fill="#FFFFFF" opacity="0.9" />
      <rect x="12" y="18" width="21" height="2" rx="1" fill="#FFFFFF" />
      <rect
        x="0.5"
        y="0.5"
        width="44"
        height="29"
        rx="2.5"
        fill="none"
        stroke="#182B29"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
    </svg>
  );
}
