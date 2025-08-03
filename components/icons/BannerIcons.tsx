
import React from 'react';

const BannerGalaxy: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="g" cx="50%" cy="50%" r="50%">
        <stop stopColor="#7a2aff" offset="0%"/>
        <stop stopColor="#2e005b" offset="100%"/>
      </radialGradient>
      <filter id="f">
        <feTurbulence type="fractalNoise" baseFrequency=".01" numOctaves="5"/>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect width="100%" height="100%" filter="url(#f)" opacity="0.4" fill="#000"/>
  </svg>
);

const BannerSynthwave: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
            <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#4A00E0"/>
                <stop offset="100%" stopColor="#8E2DE2"/>
            </linearGradient>
            <radialGradient id="sun" cx="50%" cy="150%" r="100%">
                <stop offset="0%" stopColor="#ffd700"/>
                <stop offset="50%" stopColor="#ff8c00"/>
                <stop offset="100%" stopColor="transparent"/>
            </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#sky)" />
        <circle cx="400" cy="150" r="150" fill="url(#sun)" />
        <g transform="translate(0, 160)">
            {[...Array(20)].map((_, i) => (
                <line key={i} x1={i * 40 - 200} y1="40" x2="400" y2="-100" strokeWidth="2" stroke="rgba(255, 255, 255, 0.2)" />
            ))}
            {[...Array(10)].map((_, i) => (
                 <line key={i} x1="-200" y1={i * 5} x2="1000" y2={i * 5} strokeWidth="2" stroke="rgba(255, 255, 255, 0.2)" />
            ))}
        </g>
    </svg>
);


export const BANNER_MAP = {
    'banner_galaxy': { name: 'Galaxy', component: BannerGalaxy },
    'banner_synthwave': { name: 'Synthwave', component: BannerSynthwave },
};

export type BannerId = keyof typeof BANNER_MAP;

export const ProfileBanner: React.FC<{ bannerId: string | null; }> = ({ bannerId }) => {
    const BannerComponent = bannerId ? BANNER_MAP[bannerId as BannerId]?.component : null;

    if (!BannerComponent) {
        // Fallback banner
        return <div className="w-full h-full bg-gradient-to-tr from-dark-card to-dark-surface"></div>;
    }

    return <BannerComponent />;
};
