import React from 'react';

interface GameIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

// Helper for consistent sizing
const getDimensions = (size?: number | string) => {
  if (typeof size === 'number') return { width: size, height: size };
  if (typeof size === 'string') return { width: size, height: size };
  return {};
};

/**
 * 1. INFRASTRUCTURE / CITY / BUILDINGS
 * 3D Isometric arcology skyscraper complex with gantry structures, illuminated windows, and metallic roof fins.
 */
export const GameIconInfrastructure: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="infra_sky_base" x1="12" y1="56" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1e1b4b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="infra_tower_l" x1="16" y1="20" x2="32" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#818cf8" />
        <stop offset="50%" stopColor="#4f46e5" />
        <stop offset="100%" stopColor="#312e81" />
      </linearGradient>
      <linearGradient id="infra_tower_r" x1="32" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="50%" stopColor="#3730a3" />
        <stop offset="100%" stopColor="#1e1b4b" />
      </linearGradient>
      <linearGradient id="infra_roof_top" x1="32" y1="8" x2="32" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#c7d2fe" />
        <stop offset="100%" stopColor="#818cf8" />
      </linearGradient>
      <linearGradient id="infra_gold_spire" x1="32" y1="4" x2="32" y2="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#a16207" />
      </linearGradient>
      <radialGradient id="infra_glow" cx="32" cy="18" r="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
      </radialGradient>
      <filter id="infra_drop" x="4" y="4" width="56" height="58" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.65" />
      </filter>
    </defs>

    {/* Ambient Glow */}
    <circle cx="32" cy="24" r="22" fill="url(#infra_glow)" />

    <g filter="url(#infra_drop)">
      {/* Heavy Plinth / Base Foundation */}
      <polygon points="10,54 32,60 54,54 32,48" fill="#1e1b4b" stroke="#4f46e5" strokeWidth="1" />
      <polygon points="10,54 32,60 32,63 10,57" fill="#0f172a" />
      <polygon points="54,54 32,60 32,63 54,57" fill="#020617" />

      {/* Left Auxiliary Tower */}
      <polygon points="14,32 24,26 24,52 14,52" fill="#4338ca" />
      <polygon points="24,26 30,29 30,52 24,52" fill="#312e81" />
      <polygon points="14,32 20,29 30,29 24,26" fill="#a5b4fc" />
      {/* Windows Left */}
      <rect x="17" y="34" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="20" y="34" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="17" y="40" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="20" y="40" width="2" height="3" rx="0.5" fill="#fde047" />
      <rect x="17" y="46" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="20" y="46" width="2" height="3" rx="0.5" fill="#38bdf8" />

      {/* Right Auxiliary Tower */}
      <polygon points="34,28 40,24 50,30 44,34" fill="#818cf8" />
      <polygon points="34,28 44,34 44,52 34,52" fill="#3730a3" />
      <polygon points="44,34 50,30 50,52 44,52" fill="#1e1b4b" />
      {/* Windows Right */}
      <rect x="37" y="36" width="2" height="3" rx="0.5" fill="#fde047" />
      <rect x="40" y="36" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="37" y="42" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="40" y="42" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="46" y="36" width="2" height="3" rx="0.5" fill="#38bdf8" />
      <rect x="46" y="42" width="2" height="3" rx="0.5" fill="#fde047" />

      {/* Main Central Arcology Tower (Dominant) */}
      <polygon points="22,20 32,14 32,54 22,54" fill="url(#infra_tower_l)" />
      <polygon points="32,14 42,20 42,54 32,54" fill="url(#infra_tower_r)" />
      <polygon points="22,20 32,14 42,20 32,24" fill="url(#infra_roof_top)" stroke="#c7d2fe" strokeWidth="0.5" />

      {/* High-Tech Central Spire */}
      <polygon points="31,6 33,6 32,14" fill="url(#infra_gold_spire)" />
      <circle cx="32" cy="5" r="1.5" fill="#fef08a" />
      <line x1="28" y1="12" x2="36" y2="12" stroke="#fde047" strokeWidth="0.75" />

      {/* Glowing Energy Core Windows on Main Tower */}
      <line x1="25" y1="26" x2="29" y2="26" stroke="#67e8f9" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="25" y1="32" x2="29" y2="32" stroke="#67e8f9" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="25" y1="38" x2="29" y2="38" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="25" y1="44" x2="29" y2="44" stroke="#67e8f9" strokeWidth="1.2" strokeLinecap="round" />

      <line x1="35" y1="26" x2="39" y2="26" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="35" y1="32" x2="39" y2="32" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="35" y1="38" x2="39" y2="38" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="35" y1="44" x2="39" y2="44" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" />

      {/* Skybridge Linking Auxiliary to Main Tower */}
      <polygon points="22,34 18,36 18,38 22,36" fill="#c7d2fe" />
      <polygon points="42,32 46,34 46,36 42,34" fill="#a5b4fc" />

      {/* Gantry crane / Construction hoist on roof */}
      <line x1="38" y1="16" x2="44" y2="12" stroke="#f59e0b" strokeWidth="1" />
      <line x1="44" y1="12" x2="44" y2="17" stroke="#f59e0b" strokeWidth="0.75" strokeDasharray="1 1" />
    </g>
  </svg>
);

/**
 * 2. TECHNOLOGY / R&D / QUANTUM CORE
 * Floating 3D holographic quantum device with orbit rings, faceted emitter core, and cyan energy circuits.
 */
export const GameIconTechnology: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <radialGradient id="tech_plasma" cx="32" cy="32" r="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="35%" stopColor="#67e8f9" />
        <stop offset="70%" stopColor="#06b6d4" />
        <stop offset="100%" stopColor="#083344" />
      </radialGradient>
      <linearGradient id="tech_ring_1" x1="12" y1="18" x2="52" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="50%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0369a1" />
      </linearGradient>
      <linearGradient id="tech_facet_l" x1="20" y1="20" x2="32" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22d3ee" />
        <stop offset="100%" stopColor="#0e7490" />
      </linearGradient>
      <linearGradient id="tech_facet_r" x1="32" y1="20" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#06b6d4" />
        <stop offset="100%" stopColor="#155e75" />
      </linearGradient>
      <filter id="tech_glow_fx" x="0" y="0" width="64" height="64" filterUnits="userSpaceOnUse">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    {/* Ambient Plasma Glow */}
    <circle cx="32" cy="32" r="26" fill="#0891b2" fillOpacity="0.15" />
    <circle cx="32" cy="32" r="16" fill="#22d3ee" fillOpacity="0.25" filter="url(#tech_glow_fx)" />

    {/* Outer Dimensional Orbital Rings */}
    <ellipse cx="32" cy="32" rx="26" ry="10" stroke="url(#tech_ring_1)" strokeWidth="1.8" transform="rotate(-30 32 32)" strokeDasharray="14 3 4 3" />
    <ellipse cx="32" cy="32" rx="26" ry="10" stroke="#67e8f9" strokeWidth="1.5" transform="rotate(45 32 32)" strokeDasharray="18 4 6 4" opacity="0.8" />

    {/* Orbital Micro-Satellites / Power Nodes */}
    <circle cx="16" cy="22" r="2.5" fill="#fef08a" stroke="#eab308" strokeWidth="0.75" />
    <circle cx="48" cy="42" r="2.5" fill="#67e8f9" stroke="#0891b2" strokeWidth="0.75" />
    <circle cx="46" cy="18" r="2" fill="#a5f3fc" />

    {/* Levitating Octahedral Quantum Core */}
    {/* Upper Pyramid */}
    <polygon points="32,14 22,30 32,34" fill="url(#tech_facet_l)" stroke="#a5f3fc" strokeWidth="0.75" />
    <polygon points="32,14 42,30 32,34" fill="url(#tech_facet_r)" stroke="#a5f3fc" strokeWidth="0.75" />
    {/* Lower Inverted Pyramid */}
    <polygon points="32,50 22,34 32,30" fill="#0891b2" stroke="#06b6d4" strokeWidth="0.75" />
    <polygon points="32,50 42,34 32,30" fill="#0e7490" stroke="#06b6d4" strokeWidth="0.75" />

    {/* Central Floating Fusion Spherical Orb */}
    <circle cx="32" cy="32" r="6" fill="url(#tech_plasma)" />
    <circle cx="30" cy="30" r="2" fill="#ffffff" opacity="0.9" />

    {/* Precision Holographic Alignment Marks */}
    <line x1="32" y1="8" x2="32" y2="13" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="32" y1="51" x2="32" y2="56" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8" y1="32" x2="13" y2="32" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="51" y1="32" x2="56" y2="32" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />

    {/* Corner Circuit Pins */}
    <circle cx="10" cy="10" r="1.5" fill="#06b6d4" />
    <path d="M10 10 L16 10 L20 14" stroke="#0e7490" strokeWidth="1" strokeLinecap="round" fill="none" />
    <circle cx="54" cy="54" r="1.5" fill="#06b6d4" />
    <path d="M54 54 L48 54 L44 50" stroke="#0e7490" strokeWidth="1" strokeLinecap="round" fill="none" />
  </svg>
);

/**
 * 3. CITIZENS / POPULATION / DEMOGRAPHICS
 * Trio of dimensional citizen figures with sovereign golden ceremonial collars and high-tech status halos.
 */
export const GameIconPopulation: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="pop_front_body" x1="32" y1="28" x2="32" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="35%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0c4a6e" />
      </linearGradient>
      <linearGradient id="pop_side_body" x1="18" y1="32" x2="18" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
      <linearGradient id="pop_gold_trim" x1="20" y1="10" x2="44" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#a16207" />
      </linearGradient>
      <radialGradient id="pop_head_glow" cx="32" cy="18" r="8" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#bae6fd" />
        <stop offset="70%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </radialGradient>
      <filter id="pop_shadow" x="2" y="8" width="60" height="52" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.5" />
      </filter>
    </defs>

    {/* Background Halo */}
    <circle cx="32" cy="28" r="24" fill="#0284c7" fillOpacity="0.15" />

    <g filter="url(#pop_shadow)">
      {/* Left Citizen (Secondary layer) */}
      <circle cx="18" cy="22" r="5.5" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="0.8" />
      <path d="M8 48 C8 37 14 33 18 33 C22 33 28 37 28 48 Z" fill="url(#pop_side_body)" stroke="#1e3a8a" strokeWidth="0.75" />
      <path d="M14 36 L18 42 L22 36" stroke="#93c5fd" strokeWidth="1" strokeLinecap="round" />

      {/* Right Citizen (Secondary layer) */}
      <circle cx="46" cy="22" r="5.5" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="0.8" />
      <path d="M36 48 C36 37 42 33 46 33 C50 33 56 37 56 48 Z" fill="url(#pop_side_body)" stroke="#1e3a8a" strokeWidth="0.75" />
      <path d="M42 36 L46 42 L50 36" stroke="#93c5fd" strokeWidth="1" strokeLinecap="round" />

      {/* Foreground Central Prime Citizen (Dominant Leader) */}
      {/* Head with sovereign diadem / corona */}
      <circle cx="32" cy="18" r="7.5" fill="url(#pop_head_glow)" stroke="#e0f2fe" strokeWidth="1.2" />
      <ellipse cx="32" cy="13" rx="5" ry="2" fill="none" stroke="url(#pop_gold_trim)" strokeWidth="1.2" />
      <circle cx="32" cy="11.5" r="1.2" fill="#fef08a" />

      {/* Imperial Robe & Armor */}
      <path d="M18 56 C18 40 24 33 32 33 C40 33 46 40 46 56 Z" fill="url(#pop_front_body)" stroke="#38bdf8" strokeWidth="1" />

      {/* Gold Gorget / Sovereign Crest */}
      <path d="M26 34 Q32 44 38 34" stroke="url(#pop_gold_trim)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <polygon points="32,41 29,46 35,46" fill="#fde047" stroke="#ca8a04" strokeWidth="0.5" />

      {/* High-tech Citizen ID Band */}
      <rect x="27" y="49" width="10" height="2" rx="1" fill="#7dd3fc" />
    </g>
  </svg>
);

/**
 * 4. TREASURY / SOVEREIGN FUNDS / GOLD BULLION
 * Stacked 3D gold ingots with stamped imperial coins, radiant sheen, and sparkling bullion chest.
 */
export const GameIconTreasury: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="gold_top" x1="10" y1="20" x2="40" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="50%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#eab308" />
      </linearGradient>
      <linearGradient id="gold_front" x1="20" y1="24" x2="20" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#eab308" />
        <stop offset="60%" stopColor="#ca8a04" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
      <linearGradient id="gold_side" x1="36" y1="24" x2="48" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ca8a04" />
        <stop offset="100%" stopColor="#713f12" />
      </linearGradient>
      <radialGradient id="coin_glow" cx="32" cy="32" r="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
      </radialGradient>
      <filter id="gold_shadow" x="2" y="8" width="60" height="52" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Ambient Gold Aura */}
    <circle cx="32" cy="34" r="24" fill="url(#coin_glow)" />

    <g filter="url(#gold_shadow)">
      {/* Lower Ingot 1 (Left) */}
      <polygon points="12,38 30,38 24,31 8,31" fill="url(#gold_top)" />
      <polygon points="8,31 12,38 12,47 8,40" fill="url(#gold_side)" />
      <polygon points="12,38 30,38 30,47 12,47" fill="url(#gold_front)" />

      {/* Lower Ingot 2 (Right) */}
      <polygon points="28,38 46,38 40,31 24,31" fill="url(#gold_top)" />
      <polygon points="24,31 28,38 28,47 24,40" fill="url(#gold_side)" />
      <polygon points="28,38 46,38 46,47 28,47" fill="url(#gold_front)" />

      {/* Pyramid Top Gold Ingot */}
      <polygon points="20,29 38,29 32,22 16,22" fill="#fffbeb" stroke="#fef08a" strokeWidth="0.5" />
      <polygon points="16,22 20,29 20,37 16,30" fill="url(#gold_side)" />
      <polygon points="20,29 38,29 38,37 20,37" fill="url(#gold_front)" />
      {/* Ingot Stamp 999.9 */}
      <line x1="24" y1="33" x2="34" y2="33" stroke="#713f12" strokeWidth="0.8" />

      {/* Upright Front Sovereign Gold Coin (Large) */}
      <g transform="translate(36, 26)">
        {/* Coin rim */}
        <circle cx="12" cy="14" r="13" fill="#ca8a04" stroke="#713f12" strokeWidth="1" />
        <circle cx="11.5" cy="13.5" r="12.5" fill="url(#gold_top)" />
        <circle cx="11.5" cy="13.5" r="10" fill="url(#gold_front)" stroke="#fef08a" strokeWidth="0.75" />
        {/* Embossed Sovereign Crest (Crown & Value) */}
        <path d="M8 17 L10 12 L11.5 15 L13 12 L15 17 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
        <circle cx="11.5" cy="10" r="1" fill="#ffffff" />
        {/* Coin reeding dots */}
        <circle cx="4" cy="13.5" r="0.6" fill="#fef08a" />
        <circle cx="19" cy="13.5" r="0.6" fill="#fef08a" />
        <circle cx="11.5" cy="6" r="0.6" fill="#fef08a" />
        <circle cx="11.5" cy="21" r="0.6" fill="#fef08a" />
      </g>

      {/* Secondary Foreground Coin */}
      <g transform="translate(10, 40)">
        <ellipse cx="14" cy="9" rx="10" ry="5" fill="#ca8a04" />
        <ellipse cx="14" cy="7.5" rx="10" ry="5" fill="url(#gold_top)" stroke="#fef08a" strokeWidth="0.5" />
        <ellipse cx="14" cy="7.5" rx="7.5" ry="3.5" fill="none" stroke="#ca8a04" strokeWidth="0.5" />
      </g>

      {/* Specular Sparkles */}
      <polygon points="46,14 47.5,17 50.5,18.5 47.5,20 46,23 44.5,20 41.5,18.5 44.5,17" fill="#ffffff" />
      <polygon points="18,18 19,20 21,21 19,22 18,24 17,22 15,21 17,20" fill="#ffffff" opacity="0.9" />
    </g>
  </svg>
);

/**
 * 5. GDP / ECONOMIC WEALTH & EXPANSION
 * 3D isometric faceted growth pillars with ascending golden arrow and wealth diamond node.
 */
export const GameIconGdp: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="gdp_bar_1" x1="12" y1="36" x2="22" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
      <linearGradient id="gdp_bar_2" x1="24" y1="26" x2="34" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="gdp_bar_3" x1="36" y1="16" x2="46" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ee7b7" />
        <stop offset="100%" stopColor="#10b981" />
      </linearGradient>
      <linearGradient id="gdp_arrow" x1="10" y1="44" x2="52" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#ef4444" />
      </linearGradient>
      <filter id="gdp_shadow" x="2" y="6" width="60" height="54" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Growth Aura */}
    <circle cx="34" cy="30" r="24" fill="#10b981" fillOpacity="0.15" />

    <g filter="url(#gdp_shadow)">
      {/* Base Platform Grid */}
      <polygon points="8,52 32,58 56,52 32,46" fill="#064e3b" stroke="#059669" strokeWidth="0.75" />

      {/* Bar 1 (Shortest, Left) */}
      <polygon points="12,38 18,35 24,38 18,41" fill="#6ee7b7" />
      <polygon points="12,38 18,41 18,52 12,49" fill="url(#gdp_bar_1)" />
      <polygon points="18,41 24,38 24,49 18,52" fill="#065f46" />

      {/* Bar 2 (Medium, Center) */}
      <polygon points="24,28 30,25 36,28 30,31" fill="#a7f3d0" />
      <polygon points="24,28 30,31 30,52 24,49" fill="url(#gdp_bar_2)" />
      <polygon points="30,31 36,28 36,49 30,52" fill="#047857" />

      {/* Bar 3 (Tallest, Right) */}
      <polygon points="36,18 42,15 48,18 42,21" fill="#d1fae5" />
      <polygon points="36,18 42,21 42,52 36,49" fill="url(#gdp_bar_3)" />
      <polygon points="42,21 48,18 48,49 42,52" fill="#065f46" />

      {/* Surge Arrow Path */}
      <path
        d="M12 40 Q26 34 38 18"
        fill="none"
        stroke="url(#gdp_arrow)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* 3D Arrowhead */}
      <polygon points="48,8 46,20 38,16" fill="#fde047" stroke="#b45309" strokeWidth="0.75" />
      <polygon points="48,8 38,16 41,11" fill="#fef08a" />

      {/* Radiant Apex Diamond */}
      <polygon points="48,8 53,13 48,18 43,13" fill="#ffffff" stroke="#f59e0b" strokeWidth="0.75" />
      <circle cx="48" cy="13" r="1.5" fill="#f59e0b" />
    </g>
  </svg>
);

/**
 * 6. FOOD / AGRICULTURE / HARVEST
 * Lush golden wheat sheaves tied with crimson ribbon and gold buckle, plump ripe kernels with dew sheen.
 */
export const GameIconFood: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="wheat_gold" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
      <linearGradient id="wheat_stem" x1="32" y1="36" x2="32" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#a3e635" />
        <stop offset="100%" stopColor="#4d7c0f" />
      </linearGradient>
      <linearGradient id="wheat_ribbon" x1="24" y1="38" x2="40" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f43f5e" />
        <stop offset="100%" stopColor="#881337" />
      </linearGradient>
      <filter id="food_shadow" x="4" y="6" width="56" height="54" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.5" />
      </filter>
    </defs>

    {/* Nature Aura */}
    <circle cx="32" cy="30" r="24" fill="#84cc16" fillOpacity="0.15" />

    <g filter="url(#food_shadow)">
      {/* Left Stalk */}
      <path d="M22 56 Q28 42 22 20" stroke="url(#wheat_stem)" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Left Grains */}
      <ellipse cx="18" cy="18" rx="3.5" ry="5.5" transform="rotate(-35 18 18)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="24" cy="22" rx="3.5" ry="5.5" transform="rotate(-15 24 22)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="19" cy="27" rx="3.5" ry="5.5" transform="rotate(-40 19 27)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="25" cy="32" rx="3.5" ry="5.5" transform="rotate(-20 25 32)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />

      {/* Right Stalk */}
      <path d="M42 56 Q36 42 42 20" stroke="url(#wheat_stem)" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Right Grains */}
      <ellipse cx="46" cy="18" rx="3.5" ry="5.5" transform="rotate(35 46 18)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="40" cy="22" rx="3.5" ry="5.5" transform="rotate(15 40 22)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="45" cy="27" rx="3.5" ry="5.5" transform="rotate(40 45 27)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="39" cy="32" rx="3.5" ry="5.5" transform="rotate(20 39 32)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />

      {/* Central Majestic Stalk (Dominant) */}
      <path d="M32 58 L32 16" stroke="url(#wheat_stem)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Central Wheat Head */}
      <ellipse cx="32" cy="12" rx="3" ry="6" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.6" />
      <ellipse cx="28" cy="16" rx="3.5" ry="6" transform="rotate(-25 28 16)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="36" cy="16" rx="3.5" ry="6" transform="rotate(25 36 16)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="27" cy="23" rx="3.5" ry="6" transform="rotate(-25 27 23)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="37" cy="23" rx="3.5" ry="6" transform="rotate(25 37 23)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="28" cy="30" rx="3.5" ry="6" transform="rotate(-25 28 30)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="36" cy="30" rx="3.5" ry="6" transform="rotate(25 36 30)" fill="url(#wheat_gold)" stroke="#713f12" strokeWidth="0.5" />

      {/* Crimson Silk Tie & Golden Buckle */}
      <ellipse cx="32" cy="42" rx="11" ry="4" fill="url(#wheat_ribbon)" stroke="#4c0519" strokeWidth="0.8" />
      <path d="M28 44 L24 53 L29 50 L32 54 L32 44" fill="#be123c" />
      <path d="M36 44 L40 53 L35 50 L32 54 L32 44" fill="#9f1239" />
      {/* Gold Buckle */}
      <rect x="29" y="39.5" width="6" height="5" rx="1" fill="#fde047" stroke="#713f12" strokeWidth="0.8" />
      <rect x="30.5" y="41" width="3" height="2" rx="0.5" fill="#713f12" />

      {/* Whisker Awns */}
      <line x1="32" y1="8" x2="32" y2="4" stroke="#eab308" strokeWidth="1" strokeLinecap="round" />
      <line x1="28" y1="12" x2="22" y2="6" stroke="#eab308" strokeWidth="1" strokeLinecap="round" />
      <line x1="36" y1="12" x2="42" y2="6" stroke="#eab308" strokeWidth="1" strokeLinecap="round" />
    </g>
  </svg>
);

/**
 * 7. ENERGY / POWER GRID / FUSION TURBINE
 * 3D dimensional plasma power cell with glowing lightning filament and high-voltage containment coils.
 */
export const GameIconEnergy: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="energy_core" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#eab308" />
        <stop offset="80%" stopColor="#ca8a04" />
        <stop offset="100%" stopColor="#713f12" />
      </linearGradient>
      <linearGradient id="energy_copper" x1="20" y1="12" x2="44" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fdba74" />
        <stop offset="50%" stopColor="#ea580c" />
        <stop offset="100%" stopColor="#7c2d12" />
      </linearGradient>
      <radialGradient id="energy_glow" cx="32" cy="32" r="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" stopOpacity="0.4" />
        <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.15" />
        <stop offset="100%" stopColor="#b45309" stopOpacity="0" />
      </radialGradient>
      <filter id="energy_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Intense Ambient Glow */}
    <circle cx="32" cy="32" r="26" fill="url(#energy_glow)" />

    <g filter="url(#energy_shadow)">
      {/* Heavy Industrial Battery / Reactor Chassis */}
      {/* Top Cap */}
      <ellipse cx="32" cy="14" rx="15" ry="6" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
      <ellipse cx="32" cy="13" rx="8" ry="3" fill="#fde047" stroke="#eab308" strokeWidth="0.8" />
      <rect x="30" y="8" width="4" height="4" rx="1" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />

      {/* Main Glass / Magnetic Containment Cylinder */}
      <path d="M17 14 L17 50 C17 55 47 55 47 50 L47 14 Z" fill="#0f172a" fillOpacity="0.85" stroke="#334155" strokeWidth="1.2" />

      {/* Copper Induction Rings (3D Wrapped) */}
      <ellipse cx="32" cy="22" rx="15.5" ry="4" fill="none" stroke="url(#energy_copper)" strokeWidth="2.5" />
      <ellipse cx="32" cy="42" rx="15.5" ry="4" fill="none" stroke="url(#energy_copper)" strokeWidth="2.5" />

      {/* Bottom Heavy Generator Base */}
      <ellipse cx="32" cy="50" rx="15" ry="6" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
      <path d="M17 50 C17 55 47 55 47 50 L47 54 C47 59 17 59 17 54 Z" fill="#0f172a" />

      {/* High-Voltage Central Lightning Arc (Multi-faceted 3D Bolt) */}
      <polygon
        points="34,16 23,32 31,32 26,48 41,30 33,30 38,16"
        fill="#ffffff"
        filter="drop-shadow(0 0 4px #fde047)"
      />
      <polygon
        points="33.5,18 25,31 31,31 28,45 39,30 33,30 37,18"
        fill="#fde047"
      />
      <polygon
        points="33,20 27,30 31,30 29,42 37,30 33,30 36,20"
        fill="#fef08a"
      />

      {/* Plasma Discharge Sparks */}
      <circle cx="21" cy="28" r="1.2" fill="#ffffff" />
      <circle cx="43" cy="36" r="1.2" fill="#ffffff" />
      <circle cx="23" cy="42" r="1" fill="#fde047" />
      <circle cx="41" cy="24" r="1" fill="#fde047" />
    </g>
  </svg>
);

/**
 * 8. HAPPINESS / CITIZEN WELFARE & BLISS
 * Gilded imperial laurel wreath encircling a radiant sovereign sun/heart emblem with polished jewel facets.
 */
export const GameIconHappiness: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="happy_sun" x1="20" y1="16" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffe4e6" />
        <stop offset="35%" stopColor="#fb7185" />
        <stop offset="80%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#9f1239" />
      </linearGradient>
      <linearGradient id="happy_laurel" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#a16207" />
      </linearGradient>
      <radialGradient id="happy_glow" cx="32" cy="30" r="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fb7185" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
      </radialGradient>
      <filter id="happy_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Warm Ambient Aura */}
    <circle cx="32" cy="32" r="26" fill="url(#happy_glow)" />

    <g filter="url(#happy_shadow)">
      {/* Imperial Laurel Wreath (Left Arch) */}
      <path d="M32 54 C16 54 10 38 14 20 C15 17 18 13 22 10" fill="none" stroke="url(#happy_laurel)" strokeWidth="2.2" strokeLinecap="round" />
      {/* Left Laurel Leaves */}
      <ellipse cx="14" cy="44" rx="3.5" ry="6" transform="rotate(-30 14 44)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="10" cy="33" rx="3.5" ry="6" transform="rotate(-15 10 33)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="12" cy="22" rx="3.5" ry="6" transform="rotate(15 12 22)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="18" cy="13" rx="3.5" ry="6" transform="rotate(45 18 13)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />

      {/* Imperial Laurel Wreath (Right Arch) */}
      <path d="M32 54 C48 54 54 38 50 20 C49 17 46 13 42 10" fill="none" stroke="url(#happy_laurel)" strokeWidth="2.2" strokeLinecap="round" />
      {/* Right Laurel Leaves */}
      <ellipse cx="50" cy="44" rx="3.5" ry="6" transform="rotate(30 50 44)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="54" cy="33" rx="3.5" ry="6" transform="rotate(15 54 33)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="52" cy="22" rx="3.5" ry="6" transform="rotate(-15 52 22)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />
      <ellipse cx="46" cy="13" rx="3.5" ry="6" transform="rotate(-45 46 13)" fill="url(#happy_laurel)" stroke="#713f12" strokeWidth="0.5" />

      {/* Sovereign Sun / Heart Medallion at Center */}
      <circle cx="32" cy="30" r="14" fill="url(#happy_sun)" stroke="#ffe4e6" strokeWidth="1.2" />

      {/* Heart-Shaped Jewel Relief */}
      <path
        d="M32 38 C32 38 23 32 23 26 C23 22 26 19 29.5 19 C31 19 32 20.5 32 20.5 C32 20.5 33 19 34.5 19 C38 19 41 22 41 26 C41 32 32 38 32 38 Z"
        fill="#ffe4e6"
        stroke="#fda4af"
        strokeWidth="0.75"
      />
      {/* Inner Radiant Gem */}
      <path
        d="M32 36 C32 36 25 31 25 26.5 C25 23.5 27 21 29.5 21 C31 21 32 22 32 22 C32 22 33 21 34.5 21 C37 21 39 23.5 39 26.5 C39 31 32 36 32 36 Z"
        fill="#f43f5e"
      />

      {/* Smiling Welfare Crest Line */}
      <path d="M26 34 Q32 40 38 34" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Bottom Ceremonial Ribbon Node */}
      <circle cx="32" cy="54" r="3" fill="#fde047" stroke="#854d0e" strokeWidth="1" />
      <polygon points="32,54 28,60 32,58 36,60" fill="#ca8a04" />
    </g>
  </svg>
);

/**
 * 9. EMPLOYMENT / WORKFORCE / INDUSTRY
 * Precision heavy titanium gear, robotic anvil, and executive briefcase with holographic work schematics.
 */
export const GameIconEmployment: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="gear_steel" x1="12" y1="12" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="50%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
      <linearGradient id="briefcase_gold" x1="20" y1="26" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2dd4bf" />
        <stop offset="50%" stopColor="#0f766e" />
        <stop offset="100%" stopColor="#134e4a" />
      </linearGradient>
      <filter id="emp_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Subtle Industrial Aura */}
    <circle cx="32" cy="32" r="26" fill="#14b8a6" fillOpacity="0.12" />

    <g filter="url(#emp_shadow)">
      {/* Background Precision Heavy Cogwheel */}
      <g transform="translate(4, 2)">
        <circle cx="28" cy="24" r="14" fill="url(#gear_steel)" stroke="#cbd5e1" strokeWidth="1" />
        <circle cx="28" cy="24" r="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.2" />
        {/* Gear Teeth (8 isometric cogs) */}
        <rect x="26" y="8" width="4" height="4" rx="1" fill="#cbd5e1" />
        <rect x="26" y="36" width="4" height="4" rx="1" fill="#475569" />
        <rect x="12" y="22" width="4" height="4" rx="1" fill="#94a3b8" />
        <rect x="40" y="22" width="4" height="4" rx="1" fill="#64748b" />
        <rect x="16" y="12" width="4" height="4" rx="1" transform="rotate(45 18 14)" fill="#cbd5e1" />
        <rect x="36" y="32" width="4" height="4" rx="1" transform="rotate(45 38 34)" fill="#334155" />
        <rect x="36" y="12" width="4" height="4" rx="1" transform="rotate(-45 38 14)" fill="#cbd5e1" />
        <rect x="16" y="32" width="4" height="4" rx="1" transform="rotate(-45 18 34)" fill="#475569" />
      </g>

      {/* Foreground Executive Briefcase & Toolkit */}
      {/* Briefcase Handle */}
      <path d="M26 30 L26 24 C26 22 38 22 38 24 L38 30" fill="none" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      {/* Main Body */}
      <rect x="16" y="30" width="34" height="24" rx="3" fill="url(#briefcase_gold)" stroke="#5eead4" strokeWidth="1" />
      {/* Reinforced Brass Corner Brackets */}
      <path d="M16 34 L20 30" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      <path d="M50 34 L46 30" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 50 L20 54" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      <path d="M50 50 L46 54" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />

      {/* Center Dividing Seam & Gold Clasp */}
      <line x1="16" y1="40" x2="50" y2="40" stroke="#042f2e" strokeWidth="1.2" />
      <rect x="30" y="38" width="6" height="5" rx="1" fill="#fde047" stroke="#ca8a04" strokeWidth="0.75" />
      <circle cx="33" cy="40.5" r="0.8" fill="#713f12" />

      {/* Holographic Tool Overlay (Wrench / Drafting Stylus) */}
      <path d="M42 22 L46 26 L38 34 L34 30 Z" fill="#38bdf8" opacity="0.9" />
    </g>
  </svg>
);

/**
 * 10. INFLATION / FISCAL DEVALUATION
 * Dimensional fiscal pressure gauge with burning banknote and soaring needle.
 */
export const GameIconInflation: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="inf_flame" x1="32" y1="12" x2="32" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="30%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#dc2626" />
      </linearGradient>
      <linearGradient id="inf_dial" x1="14" y1="20" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <filter id="inf_shadow" x="4" y="6" width="56" height="54" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Warning Flare */}
    <circle cx="32" cy="34" r="24" fill="#f97316" fillOpacity="0.15" />

    <g filter="url(#inf_shadow)">
      {/* Heavy Industrial Pressure Gauge Case */}
      <circle cx="32" cy="36" r="20" fill="url(#inf_dial)" stroke="#ea580c" strokeWidth="1.8" />
      <circle cx="32" cy="36" r="16" fill="#020617" stroke="#64748b" strokeWidth="0.8" />

      {/* Gauge Calibration Arc (Green to Red zone) */}
      <path d="M20 42 A13 13 0 0 1 44 42" stroke="#475569" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M36 24 A13 13 0 0 1 44 42" stroke="#ef4444" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* High Inflation Flame Rising from Gauge Top */}
      <path
        d="M32 6 C36 12 42 16 38 24 C44 20 42 14 40 10 C46 16 44 26 36 29 C40 26 40 22 38 18 C34 26 26 25 28 17 C26 21 28 26 32 29 C24 26 24 16 32 6 Z"
        fill="url(#inf_flame)"
      />

      {/* Burning Currency Symbol / Parchment */}
      <rect x="22" y="32" width="20" height="9" rx="1.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8" />
      <circle cx="32" cy="36.5" r="2.5" fill="#ca8a04" />
      <text x="32" y="38" textAnchor="middle" fontSize="4.5" fontWeight="bold" fill="#ffffff" fontFamily="monospace">%</text>

      {/* Pressure Gauge Needle Pointed into Critical High Zone */}
      <line x1="32" y1="36.5" x2="42" y2="28" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="36.5" r="3" fill="#fde047" stroke="#b91c1c" strokeWidth="1" />
    </g>
  </svg>
);

/**
 * 11. TRADE / CARGO / TREATIES
 * 3D dimensional armored cargo container with bilateral gold exchange arrows and shipping locks.
 */
export const GameIconTrade: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="trade_box_top" x1="14" y1="20" x2="42" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
      <linearGradient id="trade_box_l" x1="12" y1="28" x2="30" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0c4a6e" />
      </linearGradient>
      <linearGradient id="trade_box_r" x1="30" y1="28" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#082f49" />
      </linearGradient>
      <linearGradient id="trade_arrow_gold" x1="10" y1="12" x2="54" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <filter id="trade_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Ambient Maritime Aura */}
    <circle cx="32" cy="32" r="26" fill="#0284c7" fillOpacity="0.15" />

    <g filter="url(#trade_shadow)">
      {/* 3D Cargo Shipping Crate */}
      {/* Top Lid */}
      <polygon points="14,24 30,16 46,24 30,32" fill="url(#trade_box_top)" stroke="#7dd3fc" strokeWidth="0.8" />
      {/* Left Wall */}
      <polygon points="14,24 30,32 30,50 14,42" fill="url(#trade_box_l)" stroke="#0284c7" strokeWidth="0.8" />
      {/* Right Wall */}
      <polygon points="30,32 46,24 46,42 30,50" fill="url(#trade_box_r)" stroke="#0284c7" strokeWidth="0.8" />

      {/* Structural Container Ribs / Ridges */}
      <line x1="20" y1="27" x2="20" y2="45" stroke="#38bdf8" strokeWidth="1" />
      <line x1="25" y1="30" x2="25" y2="48" stroke="#38bdf8" strokeWidth="1" />
      <line x1="35" y1="30" x2="35" y2="48" stroke="#0284c7" strokeWidth="1" />
      <line x1="40" y1="27" x2="40" y2="45" stroke="#0284c7" strokeWidth="1" />

      {/* Gold Sovereign Seal On Crate Front */}
      <circle cx="30" cy="41" r="3" fill="#fde047" stroke="#713f12" strokeWidth="0.8" />

      {/* Bilateral Trade Logistics Arrows (Encircling in 3D) */}
      {/* Top Forward Arrow */}
      <path d="M12 18 Q30 8 48 14" fill="none" stroke="url(#trade_arrow_gold)" strokeWidth="3" strokeLinecap="round" />
      <polygon points="52,14 44,11 46,18" fill="#fde047" stroke="#854d0e" strokeWidth="0.75" />

      {/* Bottom Return Arrow */}
      <path d="M52 46 Q34 56 16 50" fill="none" stroke="url(#trade_arrow_gold)" strokeWidth="3" strokeLinecap="round" />
      <polygon points="12,50 20,53 18,46" fill="#fde047" stroke="#854d0e" strokeWidth="0.75" />
    </g>
  </svg>
);

/**
 * 12. DIPLOMACY / UN GLOBAL COUNCIL / TREATIES
 * 3D golden sovereign globe with latitude grid, clasped by diplomatic golden handshake and olive laurels.
 */
export const GameIconDiplomacy: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="diplo_globe" x1="16" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="50%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="diplo_gold" x1="14" y1="20" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
      <filter id="diplo_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Cosmic Summit Glow */}
    <circle cx="32" cy="32" r="26" fill="#0284c7" fillOpacity="0.18" />

    <g filter="url(#diplo_shadow)">
      {/* Sovereign Globe Sphere */}
      <circle cx="32" cy="28" r="16" fill="url(#diplo_globe)" stroke="#7dd3fc" strokeWidth="1.2" />

      {/* Globe Lat/Long Wireframe */}
      <ellipse cx="32" cy="28" rx="16" ry="6" stroke="#bae6fd" strokeWidth="0.8" opacity="0.6" fill="none" />
      <ellipse cx="32" cy="28" rx="8" ry="16" stroke="#bae6fd" strokeWidth="0.8" opacity="0.6" fill="none" />
      <line x1="16" y1="28" x2="48" y2="28" stroke="#bae6fd" strokeWidth="0.8" opacity="0.6" />

      {/* Diplomatic Gold Handshake (Foreground, Lower Tier) */}
      {/* Left Hand / Cuff */}
      <path d="M12 48 L18 42 L24 45 L20 54 Z" fill="#0f172a" stroke="#475569" strokeWidth="0.75" />
      <polygon points="18,42 22,39 28,43 24,45" fill="url(#diplo_gold)" stroke="#713f12" strokeWidth="0.8" />
      {/* Left Fingers */}
      <rect x="25" y="41" width="7" height="3" rx="1.5" transform="rotate(15 25 41)" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" />
      <rect x="26" y="44" width="7" height="3" rx="1.5" transform="rotate(15 26 44)" fill="#fde047" stroke="#ca8a04" strokeWidth="0.5" />

      {/* Right Hand / Cuff */}
      <path d="M52 48 L46 42 L40 45 L44 54 Z" fill="#1e293b" stroke="#475569" strokeWidth="0.75" />
      <polygon points="46,42 42,39 36,43 40,45" fill="url(#diplo_gold)" stroke="#713f12" strokeWidth="0.8" />
      {/* Right Clasping Fingers */}
      <rect x="32" y="41" width="7" height="3" rx="1.5" transform="rotate(-15 32 41)" fill="#fde047" stroke="#ca8a04" strokeWidth="0.5" />
      <rect x="31" y="44" width="7" height="3" rx="1.5" transform="rotate(-15 31 44)" fill="#eab308" stroke="#ca8a04" strokeWidth="0.5" />

      {/* Clasp Node Star */}
      <polygon points="32,38 33,40 35,41 33,42 32,44 31,42 29,41 31,40" fill="#ffffff" />

      {/* Olive Branches Frame Base */}
      <path d="M22 56 Q32 60 42 56" stroke="url(#diplo_gold)" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="58" r="1.5" fill="#fde047" />
    </g>
  </svg>
);

/**
 * 13. CRISIS / EMERGENCY / THREAT BEACON
 * 3D dimensional hazard emblem with faceted crimson ruby crystal encased in angular hazard brackets.
 */
export const GameIconCrisis: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="crisis_ruby" x1="18" y1="12" x2="46" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fecdd3" />
        <stop offset="25%" stopColor="#f43f5e" />
        <stop offset="70%" stopColor="#be123c" />
        <stop offset="100%" stopColor="#4c0519" />
      </linearGradient>
      <linearGradient id="crisis_metal" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="35%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <filter id="crisis_shadow" x="2" y="4" width="60" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.65" />
      </filter>
    </defs>

    {/* Threat Flare Pulse */}
    <circle cx="32" cy="32" r="26" fill="#f43f5e" fillOpacity="0.22" />

    <g filter="url(#crisis_shadow)">
      {/* Heavy Triangular Hazard Framing (3D Beveled) */}
      <polygon
        points="32,6 58,52 6,52"
        fill="url(#crisis_metal)"
        stroke="#fda4af"
        strokeWidth="1.5"
      />
      <polygon
        points="32,13 51,48 13,48"
        fill="#0f172a"
        stroke="#475569"
        strokeWidth="1"
      />

      {/* Warning Hazard Stripes Along Edges */}
      <line x1="20" y1="48" x2="16" y2="52" stroke="#fde047" strokeWidth="2.5" />
      <line x1="28" y1="48" x2="24" y2="52" stroke="#fde047" strokeWidth="2.5" />
      <line x1="36" y1="48" x2="32" y2="52" stroke="#fde047" strokeWidth="2.5" />
      <line x1="44" y1="48" x2="40" y2="52" stroke="#fde047" strokeWidth="2.5" />

      {/* Faceted Crimson Crystal Heart / Core */}
      <polygon points="32,18 44,38 32,46 20,38" fill="url(#crisis_ruby)" stroke="#ffe4e6" strokeWidth="0.8" />
      <polygon points="32,18 20,38 32,34" fill="#f43f5e" />
      <polygon points="32,18 44,38 32,34" fill="#be123c" />
      <polygon points="20,38 32,46 32,34" fill="#9f1239" />
      <polygon points="44,38 32,46 32,34" fill="#4c0519" />

      {/* Specular Ruby Shimmer */}
      <polygon points="32,22 36,30 32,32 28,30" fill="#ffffff" opacity="0.9" />

      {/* High-Alert Exclamation Glyph (3D Embossed) */}
      <rect x="30.5" y="24" width="3" height="10" rx="1.5" fill="#ffffff" />
      <circle cx="32" cy="38" r="1.8" fill="#ffffff" />
    </g>
  </svg>
);

export const GameIconThreat = GameIconCrisis;

/**
 * 14. DEFENSE / SECURITY / SHIELD
 * 3D heavy forged steel & gold-trimmed tower shield with heraldic crest and crossguards.
 */
export const GameIconDefense: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="shield_gold" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#713f12" />
      </linearGradient>
      <linearGradient id="shield_steel" x1="16" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="40%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <filter id="def_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Security Aura */}
    <circle cx="32" cy="32" r="26" fill="#0284c7" fillOpacity="0.16" />

    <g filter="url(#def_shadow)">
      {/* Crossed Tactical Broadswords Behind Shield */}
      {/* Sword 1: Top-Left to Bottom-Right */}
      <line x1="10" y1="10" x2="54" y2="54" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="8,8 14,10 10,14" fill="#fde047" />
      {/* Sword 2: Top-Right to Bottom-Left */}
      <line x1="54" y1="10" x2="10" y2="54" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="56,8 50,10 54,14" fill="#fde047" />

      {/* Main Heavy Tower Shield Rim (Gold) */}
      <path
        d="M14 12 L32 6 L50 12 C50 36 32 54 32 58 C32 54 14 36 14 12 Z"
        fill="url(#shield_gold)"
        stroke="#fef08a"
        strokeWidth="1.5"
      />

      {/* Inner Steel Mantle Plate */}
      <path
        d="M18 15 L32 10 L46 15 C46 34 32 49 32 52 C32 49 18 34 18 15 Z"
        fill="url(#shield_steel)"
        stroke="#7dd3fc"
        strokeWidth="1"
      />

      {/* Heraldic Cross of Sovereignty */}
      {/* Vertical Beam */}
      <rect x="29.5" y="14" width="5" height="34" rx="1" fill="url(#shield_gold)" stroke="#ca8a04" strokeWidth="0.6" />
      {/* Horizontal Crossbeam */}
      <rect x="21" y="24" width="22" height="5" rx="1" fill="url(#shield_gold)" stroke="#ca8a04" strokeWidth="0.6" />

      {/* Central Boss / Sapphire Core */}
      <polygon points="32,22 36,26.5 32,31 28,26.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.8" />
      <circle cx="32" cy="26.5" r="1.5" fill="#ffffff" />

      {/* Rivet Studs */}
      <circle cx="18" cy="18" r="1" fill="#fde047" />
      <circle cx="46" cy="18" r="1" fill="#fde047" />
      <circle cx="32" cy="50" r="1" fill="#fde047" />
    </g>
  </svg>
);

/**
 * 15. WATER / HYDRO SYSTEMS / RESERVOIRS
 * 3D dimensional crystalline aquamarine water drop encased in futuristic hydro-filtration rings.
 */
export const GameIconWater: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="water_drop" x1="20" y1="10" x2="44" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="30%" stopColor="#38bdf8" />
        <stop offset="70%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0c4a6e" />
      </linearGradient>
      <filter id="water_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#000" floodOpacity="0.5" />
      </filter>
    </defs>

    {/* Aquatic Aura */}
    <circle cx="32" cy="34" r="26" fill="#38bdf8" fillOpacity="0.18" />

    <g filter="url(#water_shadow)">
      {/* Concentric Hydro Wave Rings at Base */}
      <ellipse cx="32" cy="52" rx="20" ry="6" fill="none" stroke="#38bdf8" strokeWidth="1.2" opacity="0.6" />
      <ellipse cx="32" cy="52" rx="14" ry="4" fill="none" stroke="#7dd3fc" strokeWidth="1" opacity="0.8" />

      {/* Main 3D Faceted Liquid Drop */}
      <path
        d="M32 8 C32 8 48 30 48 40 C48 48.8 40.8 56 32 56 C23.2 56 16 48.8 16 40 C16 30 32 8 32 8 Z"
        fill="url(#water_drop)"
        stroke="#bae6fd"
        strokeWidth="1.5"
      />

      {/* Internal Specular Glass Highlight */}
      <path
        d="M28 16 C28 16 22 28 22 38 C22 44 26 48 26 48 C24 44 24 36 28 26 Z"
        fill="#ffffff"
        opacity="0.8"
      />
      <circle cx="38" cy="42" r="3" fill="#ffffff" opacity="0.4" />

      {/* Pure Crystal Sparkle at Apex */}
      <polygon points="32,8 33.5,12 37,13.5 33.5,15 32,19 30.5,15 27,13.5 30.5,12" fill="#ffffff" />
    </g>
  </svg>
);

/**
 * 16. HOUSING / BEDS / HABITATS
 * 3D modular residential habitat dome with illuminated windows and modern structural arch.
 */
export const GameIconHousing: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="house_roof" x1="14" y1="12" x2="50" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#818cf8" />
        <stop offset="50%" stopColor="#4f46e5" />
        <stop offset="100%" stopColor="#312e81" />
      </linearGradient>
      <linearGradient id="house_wall" x1="18" y1="30" x2="46" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
      <filter id="house_shadow" x="4" y="6" width="56" height="54" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Habitat Glow */}
    <circle cx="32" cy="32" r="24" fill="#6366f1" fillOpacity="0.15" />

    <g filter="url(#house_shadow)">
      {/* Concrete Foundation Plinth */}
      <polygon points="10,52 32,58 54,52 32,46" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />

      {/* Main Structural Habitat Block */}
      <polygon points="16,34 32,24 48,34 32,44" fill="#f8fafc" />
      <polygon points="16,34 32,44 32,54 16,44" fill="url(#house_wall)" />
      <polygon points="32,44 48,34 48,44 32,54" fill="#64748b" />

      {/* Modern High-Tech Cantilever Roof */}
      <polygon points="12,30 32,16 52,30 32,38" fill="url(#house_roof)" stroke="#c7d2fe" strokeWidth="1" />

      {/* Solar Panel Cells on Roof */}
      <polygon points="22,25 32,19 32,26 22,31" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.5" />
      <polygon points="32,19 42,25 42,31 32,26" fill="#0284c7" stroke="#0369a1" strokeWidth="0.5" />

      {/* Illuminated Warm Residential Windows & Door */}
      <rect x="22" y="38" width="4" height="4" rx="1" fill="#fde047" stroke="#ca8a04" strokeWidth="0.5" />
      <rect x="38" y="38" width="4" height="4" rx="1" fill="#fde047" stroke="#ca8a04" strokeWidth="0.5" />
      <path d="M29 44 L35 40 L35 52 L29 54 Z" fill="#0f172a" />
      <line x1="32" y1="42" x2="32" y2="53" stroke="#fde047" strokeWidth="0.75" />
    </g>
  </svg>
);

/**
 * 17. UNREST / SOCIAL TENSION
 * 3D sculpted metallic solidarity fist shattering an iron restraint ring with sparks.
 */
export const GameIconUnrest: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="fist_bronze" x1="20" y1="12" x2="44" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fed7aa" />
        <stop offset="40%" stopColor="#f97316" />
        <stop offset="80%" stopColor="#c2410c" />
        <stop offset="100%" stopColor="#7c2d12" />
      </linearGradient>
      <filter id="unrest_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.65" />
      </filter>
    </defs>

    {/* Fiery Unrest Aura */}
    <circle cx="32" cy="32" r="26" fill="#ea580c" fillOpacity="0.2" />

    <g filter="url(#unrest_shadow)">
      {/* Shattered Iron Chain Link (Broken Shackle) */}
      <path d="M12 42 C12 34 18 28 26 28" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M38 28 C46 28 52 34 52 42" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
      <line x1="16" y1="46" x2="10" y2="52" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="48" y1="46" x2="54" y2="52" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />

      {/* Sparks Flying from Broken Shackle */}
      <circle cx="20" cy="24" r="1.5" fill="#fde047" />
      <circle cx="44" cy="24" r="1.5" fill="#fde047" />
      <circle cx="32" cy="10" r="1.5" fill="#ffedd5" />

      {/* Raised Solidarity Fist (Detailed 3D Sculpted) */}
      {/* Forearm */}
      <path d="M26 42 L26 58 L38 58 L38 42 Z" fill="url(#fist_bronze)" stroke="#7c2d12" strokeWidth="1" />
      {/* Wrist wrap */}
      <rect x="25" y="46" width="14" height="4" rx="1" fill="#7c2d12" stroke="#ea580c" strokeWidth="0.5" />

      {/* Fingers Curled */}
      <rect x="22" y="24" width="20" height="18" rx="4" fill="url(#fist_bronze)" stroke="#7c2d12" strokeWidth="1" />
      {/* Finger Segment Grooves */}
      <line x1="27" y1="24" x2="27" y2="34" stroke="#7c2d12" strokeWidth="1.2" />
      <line x1="32" y1="24" x2="32" y2="34" stroke="#7c2d12" strokeWidth="1.2" />
      <line x1="37" y1="24" x2="37" y2="34" stroke="#7c2d12" strokeWidth="1.2" />

      {/* Clenched Thumb */}
      <path d="M20 32 C20 28 26 28 30 32 C30 36 24 38 20 32 Z" fill="#fdba74" stroke="#7c2d12" strokeWidth="1" />

      {/* Knuckle Highlights */}
      <ellipse cx="24.5" cy="25" rx="1.8" ry="1.2" fill="#ffedd5" />
      <ellipse cx="29.5" cy="25" rx="1.8" ry="1.2" fill="#ffedd5" />
      <ellipse cx="34.5" cy="25" rx="1.8" ry="1.2" fill="#ffedd5" />
      <ellipse cx="39.5" cy="25" rx="1.8" ry="1.2" fill="#ffedd5" />
    </g>
  </svg>
);

/**
 * 18. REPUTATION / PRESTIGE / INFAMY
 * Gilded sovereign starburst medal of honor with sapphire core and imperial ribbons.
 */
export const GameIconReputation: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="rep_gold" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
      <linearGradient id="rep_ribbon" x1="20" y1="6" x2="44" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4338ca" />
        <stop offset="50%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#312e81" />
      </linearGradient>
      <filter id="rep_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#000" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Radiant Glory Glow */}
    <circle cx="32" cy="34" r="26" fill="#eab308" fillOpacity="0.2" />

    <g filter="url(#rep_shadow)">
      {/* Imperial Silk Ribbon (Top) */}
      <polygon points="22,6 32,18 42,6 42,26 22,26" fill="url(#rep_ribbon)" stroke="#c7d2fe" strokeWidth="0.8" />
      {/* Gold Ribbon Stripes */}
      <line x1="28" y1="6" x2="28" y2="26" stroke="#fde047" strokeWidth="1.5" />
      <line x1="36" y1="6" x2="36" y2="26" stroke="#fde047" strokeWidth="1.5" />

      {/* Eight-Pointed Star of Prestige */}
      <polygon
        points="32,14 36,24 46,20 42,30 52,34 42,38 46,48 36,44 32,54 28,44 18,48 22,38 12,34 22,30 18,20 28,24"
        fill="url(#rep_gold)"
        stroke="#fef08a"
        strokeWidth="1.2"
      />

      {/* Inner Raised Gold Rim */}
      <circle cx="32" cy="34" r="10" fill="#ca8a04" stroke="#fef08a" strokeWidth="1" />

      {/* Faceted Sapphire Sovereign Gem */}
      <polygon points="32,27 38,34 32,41 26,34" fill="#0284c7" stroke="#e0f2fe" strokeWidth="0.8" />
      <polygon points="32,27 26,34 32,32" fill="#38bdf8" />
      <polygon points="32,27 38,34 32,32" fill="#0369a1" />
      <polygon points="26,34 32,41 32,32" fill="#075985" />
      <polygon points="38,34 32,41 32,32" fill="#0c4a6e" />

      {/* Sparkle Glint */}
      <circle cx="32" cy="32" r="1.2" fill="#ffffff" />
    </g>
  </svg>
);

/**
 * 19. TAX RATE / FISCAL REVENUE LEVY
 * Embossed royal fiscal decree scroll sealed with crimson wax crest and gold tally tokens.
 */
export const GameIconTaxRate: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="tax_scroll" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="60%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="tax_wax" x1="36" y1="40" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f43f5e" />
        <stop offset="100%" stopColor="#881337" />
      </linearGradient>
      <filter id="tax_shadow" x="4" y="6" width="56" height="54" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>

    {/* Fiscal Aura */}
    <circle cx="32" cy="32" r="24" fill="#f59e0b" fillOpacity="0.15" />

    <g filter="url(#tax_shadow)">
      {/* Imperial Ledger Scroll */}
      <path
        d="M16 16 C16 12 24 12 28 16 L46 16 C48 14 52 14 52 18 L46 48 C44 52 38 52 36 48 L18 48 C14 50 12 46 12 42 Z"
        fill="url(#tax_scroll)"
        stroke="#b45309"
        strokeWidth="1.2"
      />

      {/* Top and Bottom Scroll Rolls */}
      <ellipse cx="20" cy="16" rx="6" ry="3" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
      <ellipse cx="44" cy="48" rx="6" ry="3" fill="#d97706" stroke="#78350f" strokeWidth="0.8" />

      {/* Tally Ledger Lines */}
      <line x1="22" y1="22" x2="40" y2="22" stroke="#78350f" strokeWidth="1" strokeLinecap="round" />
      <line x1="22" y1="27" x2="38" y2="27" stroke="#78350f" strokeWidth="1" strokeLinecap="round" />
      <line x1="22" y1="32" x2="35" y2="32" stroke="#78350f" strokeWidth="1" strokeLinecap="round" />
      <line x1="22" y1="37" x2="32" y2="37" stroke="#78350f" strokeWidth="1" strokeLinecap="round" />

      {/* Fiscal Percentage Stamp */}
      <text x="36" y="34" fontSize="9" fontWeight="bold" fill="#b45309" fontFamily="monospace">%</text>

      {/* Crimson Royal Seal of the Treasury */}
      <circle cx="42" cy="44" r="6" fill="url(#tax_wax)" stroke="#4c0519" strokeWidth="1" />
      <circle cx="42" cy="44" r="4.2" fill="none" stroke="#fecdd3" strokeWidth="0.6" />
      <polygon points="42,40 43,43 45,44 43,45 42,48 41,45 39,44 41,43" fill="#fef08a" />
      {/* Wax Ribbon Tails */}
      <polygon points="40,49 38,56 42,54 44,57 43,49" fill="#9f1239" />
    </g>
  </svg>
);

/**
 * 20. ACTION POINTS (AP) / SOVEREIGN MANDATE
 * Radiant 3D command compass star with spinning orbital gyroscopic rings and gold particle glint.
 */
export const GameIconActionPoints: React.FC<GameIconProps> = ({ size, className = 'w-5 h-5', ...props }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
    {...getDimensions(size)}
    {...props}
  >
    <defs>
      <linearGradient id="ap_gold" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#a16207" />
      </linearGradient>
      <radialGradient id="ap_glow" cx="32" cy="32" r="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#ca8a04" stopOpacity="0" />
      </radialGradient>
      <filter id="ap_shadow" x="4" y="4" width="56" height="56" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#000" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Intense Sovereign Aura */}
    <circle cx="32" cy="32" r="26" fill="url(#ap_glow)" />

    <g filter="url(#ap_shadow)">
      {/* Gyroscopic Orbital Rings */}
      <ellipse cx="32" cy="32" rx="24" ry="9" stroke="#fde047" strokeWidth="1.5" strokeDasharray="14 3 4 3" transform="rotate(-25 32 32)" />
      <ellipse cx="32" cy="32" rx="24" ry="9" stroke="#ca8a04" strokeWidth="1.2" strokeDasharray="16 4 6 4" transform="rotate(35 32 32)" opacity="0.8" />

      {/* 4-Pointed Dominant Star */}
      <polygon
        points="32,8 35,26 48,19 38,29 56,32 38,35 48,45 35,38 32,56 29,38 16,45 26,35 8,32 26,29 16,19 29,26"
        fill="url(#ap_gold)"
        stroke="#fef08a"
        strokeWidth="1.2"
      />

      {/* Inner Radiant Facets */}
      <polygon points="32,8 32,32 38,29" fill="#fef08a" />
      <polygon points="56,32 32,32 38,35" fill="#ca8a04" />
      <polygon points="32,56 32,32 26,35" fill="#854d0e" />
      <polygon points="8,32 32,32 26,29" fill="#eab308" />

      {/* Center Diamond Jewel */}
      <polygon points="32,24 40,32 32,40 24,32" fill="#ffffff" stroke="#eab308" strokeWidth="0.8" />
      <circle cx="32" cy="32" r="3.5" fill="#fde047" stroke="#ca8a04" strokeWidth="0.8" />
      <circle cx="31" cy="31" r="1.2" fill="#ffffff" />
    </g>
  </svg>
);

/**
 * Universal Game Metric Icon resolver:
 * Automatically selects the high-polish illustrated game icon corresponding to any given stat key or metric name.
 */
export const GameMetricIcon: React.FC<{
  metric: string;
  className?: string;
  size?: number | string;
}> = ({ metric, className = 'w-5 h-5', size }) => {
  const normalized = (metric || '').toLowerCase().trim();

  switch (normalized) {
    case 'infrastructure':
    case 'city':
    case 'buildings':
      return <GameIconInfrastructure className={className} size={size} />;

    case 'technology':
    case 'tech':
    case 'r&d':
    case 'rnd':
    case 'cyber':
      return <GameIconTechnology className={className} size={size} />;

    case 'population':
    case 'citizens':
    case 'citizen':
    case 'people':
    case 'demographics':
      return <GameIconPopulation className={className} size={size} />;

    case 'treasury':
    case 'coins':
    case 'funds':
    case 'gold':
    case 'wealth':
      return <GameIconTreasury className={className} size={size} />;

    case 'gdp':
    case 'growth':
    case 'economy':
      return <GameIconGdp className={className} size={size} />;

    case 'food':
    case 'foodsecurity':
    case 'agriculture':
    case 'harvest':
    case 'crops':
      return <GameIconFood className={className} size={size} />;

    case 'energy':
    case 'energygrid':
    case 'power':
    case 'grid':
    case 'electricity':
      return <GameIconEnergy className={className} size={size} />;

    case 'happiness':
    case 'welfare':
    case 'morale':
    case 'bliss':
      return <GameIconHappiness className={className} size={size} />;

    case 'employment':
    case 'labor':
    case 'jobs':
    case 'workforce':
      return <GameIconEmployment className={className} size={size} />;

    case 'inflation':
    case 'pricepressure':
      return <GameIconInflation className={className} size={size} />;

    case 'taxrate':
    case 'tax':
    case 'taxes':
      return <GameIconTaxRate className={className} size={size} />;

    case 'trade':
    case 'cargo':
    case 'treaties':
    case 'export':
    case 'import':
      return <GameIconTrade className={className} size={size} />;

    case 'diplomacy':
    case 'council':
    case 'summit':
    case 'un':
      return <GameIconDiplomacy className={className} size={size} />;

    case 'crisis':
    case 'threat':
    case 'warning':
    case 'emergency':
    case 'incident':
      return <GameIconCrisis className={className} size={size} />;

    case 'defense':
    case 'defence':
    case 'military':
    case 'security':
    case 'shield':
      return <GameIconDefense className={className} size={size} />;

    case 'water':
    case 'hydro':
    case 'reservoir':
      return <GameIconWater className={className} size={size} />;

    case 'housing':
    case 'beds':
    case 'habitats':
      return <GameIconHousing className={className} size={size} />;

    case 'unrest':
    case 'riots':
    case 'strike':
      return <GameIconUnrest className={className} size={size} />;

    case 'reputation':
    case 'infamy':
    case 'prestige':
    case 'rank':
      return <GameIconReputation className={className} size={size} />;

    case 'actionpoints':
    case 'action_points':
    case 'ap':
    case 'mandate':
      return <GameIconActionPoints className={className} size={size} />;

    default:
      return <GameIconTreasury className={className} size={size} />;
  }
};
