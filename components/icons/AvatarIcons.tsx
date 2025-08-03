
import React from 'react';

const Avatar1: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
        <mask id="mask__bauhaus" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
        </mask>
        <g mask="url(#mask__bauhaus)">
            <rect width="36" height="36" fill="#ffc200"></rect>
            <rect x="0" y="0" width="36" height="36" transform="translate(4 4) rotate(340 18 18) scale(1.1)" fill="#0c8f8f" rx="36"></rect>
            <g transform="translate(6 -1) rotate(0 18 18)">
                <path d="M18,36A18,18,0,0,1,0,18" fill="#ff0d53"></path>
                <rect x="18" y="10" width="12" height="12" rx="12" fill="#f9f9f9"></rect>
            </g>
        </g>
    </svg>
);
const Avatar2: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
        <mask id="mask__beam" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
        </mask>
        <g mask="url(#mask__beam)">
            <rect width="36" height="36" fill="#8e2de2"></rect>
            <rect x="0" y="0" width="36" height="36" transform="translate(8 8) rotate(20 18 18) scale(1)" fill="#ffffff" rx="6"></rect>
            <g transform="translate(4 4) rotate(-20 18 18)">
                <path d="M15 21c2 1 4 1 6 0" stroke="#000000" fill="none" strokeLinecap="round"></path>
                <rect x="12" y="14" width="1.5" height="2" rx="1" stroke="none" fill="#000000"></rect>
                <rect x="22.5" y="14" width="1.5" height="2" rx="1" stroke="none" fill="#000000"></rect>
            </g>
        </g>
    </svg>
);
const Avatar3: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
        <mask id="mask__pixel" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
        </mask>
        <g mask="url(#mask__pixel)">
            <rect width="36" height="36" fill="#4a00e0"></rect>
            <rect x="12" y="4" width="12" height="4" fill="#FFFFFF"></rect>
            <rect x="8" y="8" width="20" height="4" fill="#FFFFFF"></rect>
            <rect x="4" y="12" width="28" height="4" fill="#FFFFFF"></rect>
            <rect x="4" y="16" width="28" height="4" fill="#FFFFFF"></rect>
            <rect x="8" y="20" width="20" height="4" fill="#FFFFFF"></rect>
            <rect x="12" y="24" width="12" height="4" fill="#FFFFFF"></rect>
        </g>
    </svg>
);
const Avatar4: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
         <mask id="mask__ring" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
             <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
         </mask>
         <g mask="url(#mask__ring)">
             <path d="M0 0h36v36H0z" fill="#10b981"></path>
             <path d="M0 0h36v36H0z" filter="url(#filter__ring)" fill="#ef4444"></path>
             <path d="M0 0h36v36H0z" filter="url(#filter__ring)" fill="#ffc200"></path>
             <path d="M0 0h36v36H0z" filter="url(#filter__ring)" fill="#0c8f8f"></path>
         </g>
         <defs>
             <filter id="filter__ring" x="-20%" y="-20%" width="140%" height="140%" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                 <feGaussianBlur stdDeviation="1" x="0%" y="0%" width="100%" height="100%" in="SourceGraphic" result="blur"></feGaussianBlur>
             </filter>
         </defs>
    </svg>
);
const Avatar5: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
        <mask id="mask__sunset" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
        </mask>
        <g mask="url(#mask__sunset)">
            <path d="M0 0h36v36H0z" fill="#0c8f8f"></path>
            <path d="M0 0h36v36H0z" filter="url(#filter__sunset)" fill="#ffc200"></path>
            <path d="M0 0h36v36H0z" filter="url(#filter__sunset)" fill="#ff0d53"></path>
            <path d="M0 0h36v36H0z" filter="url(#filter__sunset)" fill="#4a00e0"></path>
        </g>
        <defs>
            <filter id="filter__sunset" x="-20%" y="-20%" width="140%" height="140%" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                <feGaussianBlur stdDeviation="3" x="0%" y="0%" width="100%" height="100%" in="SourceGraphic" result="blur"></feGaussianBlur>
            </filter>
        </defs>
    </svg>
);
const Avatar6: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
        <mask id="mask__marble" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
        </mask>
        <g mask="url(#mask__marble)">
            <rect width="36" height="36" fill="#4a00e0"></rect>
            <path d="M36 36H0V0h36v36z" fill="url(#gradient__marble)"></path>
        </g>
        <defs>
            <linearGradient id="gradient__marble" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(225 .5 .5)">
                <stop stopColor="#0c8f8f" offset="0%"></stop>
                <stop stopColor="#ffc200" stopOpacity="0" offset="100%"></stop>
            </linearGradient>
        </defs>
    </svg>
);
const AvatarDev: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 36 36" fill="none" role="img" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
        <mask id="mask__dev" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36">
            <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
        </mask>
        <g mask="url(#mask__dev)">
            <rect width="36" height="36" fill="#121212"></rect>
            <path d="M11 20.5v-5l-2.5 2.5" stroke="#8E2DE2" strokeWidth="2.5"></path>
            <path d="M25 15.5v5l2.5-2.5" stroke="#8E2DE2" strokeWidth="2.5"></path>
            <path d="M15 23l6-10" stroke="#4A00E0" strokeWidth="2.5"></path>
        </g>
    </svg>
);


export const AVATARS_MAP = {
    'avatar_1': { name: 'Bauhaus', component: Avatar1 },
    'avatar_2': { name: 'Beam', component: Avatar2 },
    'avatar_3': { name: 'Pixel', component: Avatar3 },
    'avatar_4': { name: 'Ring', component: Avatar4 },
    'avatar_5': { name: 'Sunset', component: Avatar5 },
    'avatar_6': { name: 'Marble', component: Avatar6 },
    'avatar_dev': { name: 'Developer', component: AvatarDev },
};

export type AvatarId = keyof typeof AVATARS_MAP;

export const Avatar: React.FC<{ avatarId: string; className?: string }> = ({ avatarId, className = 'w-10 h-10' }) => {
    const AvatarComponent = AVATARS_MAP[avatarId as AvatarId]?.component;

    if (!AvatarComponent) {
        return <Avatar1 className={className} />; // Fallback to a default avatar
    }

    return <AvatarComponent className={className} />;
};
