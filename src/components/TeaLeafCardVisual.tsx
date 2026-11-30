import React from 'react';
import type { AstralHouseCard, TeaSymbolCard } from '../data/tealeaf/types';

interface SymbolVisualProps {
  card: TeaSymbolCard;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
}

const SIZE_MAP = {
  sm: 112,
  md: 152,
  lg: 210,
};

const POLARITY_RING = {
  positive: { ring: '#d4af37', glow: 'rgba(74, 222, 128, 0.22)', badge: '#15803d', badgeText: '#dcfce7', label: 'CÁT' },
  caution: { ring: '#c97b5d', glow: 'rgba(251, 113, 133, 0.24)', badge: '#9f1239', badgeText: '#ffe4e6', label: 'CẢNH BÁO' },
  neutral: { ring: '#c8a258', glow: 'rgba(200, 162, 88, 0.18)', badge: '#334155', badgeText: '#e2e8f0', label: 'TRUNG TÍNH' },
};

/**
 * Vintage circular botanical parchment Tea Leaf Medallion card
 */
export const TeaLeafCardVisual: React.FC<SymbolVisualProps> = ({
  card,
  size = 'md',
  selected = false,
}) => {
  const px = SIZE_MAP[size];
  const style = POLARITY_RING[card.polarity];
  const uid = `tl-${card.id}-${size}`;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 200 200"
      className={`select-none transition-transform duration-300 ${
        selected ? 'scale-105' : 'group-hover:scale-[1.04]'
      }`}
      style={{
        filter: selected
          ? `drop-shadow(0 0 18px ${style.glow})`
          : 'drop-shadow(0 6px 14px rgba(0,0,0,0.55))',
      }}
    >
      <defs>
        <radialGradient id={`${uid}-parchment`} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fdf8ec" />
          <stop offset="68%" stopColor="#efe2c4" />
          <stop offset="100%" stopColor="#d4be92" />
        </radialGradient>
        <radialGradient id={`${uid}-inner`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffdf7" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#e6d3ab" stopOpacity="0.7" />
        </radialGradient>
        <path id={`${uid}-topArc`} d="M 30,100 A 70,70 0 1,1 170,100" />
        <path id={`${uid}-botArc`} d="M 174,102 A 74,74 0 1,1 26,102" />
      </defs>

      {/* Outer metallic gold rim */}
      <circle cx="100" cy="100" r="97" fill={`url(#${uid}-parchment)`} stroke={selected ? '#f7e7c4' : style.ring} strokeWidth={selected ? 4 : 3} />

      {/* Decorative vintage double inner border */}
      <circle cx="100" cy="100" r="89" fill="none" stroke="#8c6d38" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
      <circle cx="100" cy="100" r="61" fill={`url(#${uid}-inner)`} stroke="#a68446" strokeWidth="1.2" opacity="0.9" />

      {/* Subtle botanical laurel dots at 3 & 9 o'clock */}
      <circle cx="20" cy="100" r="2.2" fill="#8c6d38" />
      <circle cx="180" cy="100" r="2.2" fill="#8c6d38" />
      <text x="100" y="25" textAnchor="middle" fill="#6b4e1e" fontSize="9" fontWeight="700" letterSpacing="1.6">
        ✦
      </text>

      {/* Curved Top Title (English classic name) */}
      <text fill="#4a3514" fontSize="11.5" fontWeight="700" letterSpacing="1.2" fontFamily="Cormorant Garamond, Georgia, serif">
        <textPath href={`#${uid}-topArc`} startOffset="50%" textAnchor="middle">
          {card.nameEn.toUpperCase()}
        </textPath>
      </text>

      {/* Center Emblem Illustration */}
      <circle cx="100" cy="96" r="42" fill="#f7eed8" stroke="#c8a258" strokeWidth="0.9" opacity="0.85" />
      <text
        x="100"
        y="99"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size === 'sm' ? '42' : '46'}
      >
        {card.motif}
      </text>

      {/* Vietnamese Name Banner */}
      <rect x="34" y="138" width="132" height="22" rx="11" fill="#2c2112" fillOpacity="0.9" stroke="#c8a258" strokeWidth="0.9" />
      <text
        x="100"
        y="152.5"
        textAnchor="middle"
        fill="#f7e7c4"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        {card.nameVi}
      </text>

      {/* Bottom Polarity Pill */}
      <rect x="68" y="165" width="64" height="14" rx="7" fill={style.badge} />
      <text
        x="100"
        y="174.5"
        textAnchor="middle"
        fill={style.badgeText}
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="0.8"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        {style.label}
      </text>
    </svg>
  );
};

/**
 * Vintage circular Tea Leaf Card Back (for picking / pouch animation)
 */
export const TeaLeafCardBack: React.FC<{ size?: number }> = ({ size = 104 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" className="select-none drop-shadow-md">
    <defs>
      <radialGradient id="tl-back-bg" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#1b3b2f" />
        <stop offset="65%" stopColor="#10241d" />
        <stop offset="100%" stopColor="#081410" />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="96" fill="url(#tl-back-bg)" stroke="#c8a258" strokeWidth="3.5" />
    <circle cx="100" cy="100" r="85" fill="none" stroke="#c8a258" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
    <circle cx="100" cy="100" r="64" fill="none" stroke="#e5c176" strokeWidth="1.2" opacity="0.55" />
    {/* Ornate Teacup & Tea Leaves Filigree */}
    <text x="100" y="96" textAnchor="middle" dominantBaseline="central" fontSize="48">
      🍵
    </text>
    <text
      x="100"
      y="148"
      textAnchor="middle"
      fill="#e5c176"
      fontSize="11"
      fontWeight="700"
      letterSpacing="2"
      fontFamily="Cormorant Garamond, Georgia, serif"
    >
      TEA LEAF
    </text>
    <text x="100" y="34" textAnchor="middle" fill="#c8a258" fontSize="13">
      ✦ ✿ ✦
    </text>
  </svg>
);

/**
 * Royal Astral House circular anchor medallion (top of the Pyramid)
 */
export const AstralHouseMedallion: React.FC<{ house: AstralHouseCard; size?: number }> = ({
  house,
  size = 154,
}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" className="select-none drop-shadow-[0_0_20px_rgba(200,162,88,0.28)]">
    <defs>
      <radialGradient id={`ah-${house.id}`} cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#2b1e36" />
        <stop offset="70%" stopColor="#171226" />
        <stop offset="100%" stopColor="#0d0a16" />
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="96" fill={`url(#ah-${house.id})`} stroke="#e5c176" strokeWidth="3.5" />
    <circle cx="100" cy="100" r="86" fill="none" stroke={house.accent} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.75" />
    <text x="100" y="34" textAnchor="middle" fill="#e5c176" fontSize="9.5" fontWeight="700" letterSpacing="1.6">
      ASTRAL HOUSE
    </text>
    <circle cx="100" cy="92" r="36" fill={house.accent} fillOpacity="0.14" stroke={house.accent} strokeWidth="1.2" />
    <text x="100" y="95" textAnchor="middle" dominantBaseline="central" fill={house.accent} fontSize="40">
      {house.symbol}
    </text>
    <text
      x="100"
      y="150"
      textAnchor="middle"
      fill="#f7e7c4"
      fontSize="14"
      fontWeight="700"
      fontFamily="Cormorant Garamond, Georgia, serif"
    >
      {house.nameVi.toUpperCase()}
    </text>
    <text x="100" y="168" textAnchor="middle" fill="#94a3b8" fontSize="9.5" letterSpacing="1.2">
      {house.nameEn}
    </text>
  </svg>
);
