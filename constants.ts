
import { SocialPlatform, EngagementType, ShopItem } from './contexts/types';

// IMPORTANT: Replace this with your actual Cloudflare Worker URL after deployment.
// See README.md for instructions.
export const WORKER_BASE_URL = 'https://your-worker-name.your-subdomain.workers.dev';

// NOTE: These are now DEFAULT values. The app will prioritize settings from the developer config.
export const DEFAULT_COIN_REWARDS: Record<EngagementType, number> = {
  [EngagementType.Like]: 10,
  [EngagementType.Comment]: 25,
  [EngagementType.Share]: 20,
  [EngagementType.Follow]: 50,
  [EngagementType.Subscribe]: 50,
};

export const DEFAULT_PLATFORM_FEE = 0.1; // 10%
export const TRANSACTION_FEE_PERCENTAGE = 0.05; // 5%

export const PLATFORM_ENGAGEMENTS: Record<SocialPlatform, EngagementType[]> = {
  [SocialPlatform.Facebook]: [EngagementType.Like, EngagementType.Comment, EngagementType.Share, EngagementType.Follow],
  [SocialPlatform.Instagram]: [EngagementType.Like, EngagementType.Comment, EngagementType.Follow],
  [SocialPlatform.YouTube]: [EngagementType.Like, EngagementType.Comment, EngagementType.Subscribe],
  [SocialPlatform.Twitter]: [EngagementType.Like, EngagementType.Comment, EngagementType.Follow],
  [SocialPlatform.TikTok]: [EngagementType.Like, EngagementType.Comment, EngagementType.Follow],
};

export const SOCIAL_PLATFORMS = Object.values(SocialPlatform);

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'badge_sultan',
    name: 'Lencana Sultan',
    description: 'Tunjukkan status elit Anda dengan lencana emas yang berkilauan ini.',
    price: 10000,
    type: 'badge',
    icon: '👑',
  },
  {
    id: 'badge_pro_donor',
    name: 'Lencana Donatur Pro',
    description: 'Dapatkan pengakuan sebagai pilar komunitas dengan lencana donatur ini.',
    price: 5000,
    type: 'badge',
    icon: '💖',
  },
  {
    id: 'badge_verified',
    name: 'Lencana Terverifikasi',
    description: 'Lencana centang biru klasik untuk menunjukkan Anda adalah seorang yang serius.',
    price: 25000,
    type: 'badge',
    icon: '✔️',
  },
   {
    id: 'task_boost_1',
    name: 'Peningkat Tugas x1',
    description: 'Dorong salah satu tugas Anda ke puncak daftar selama 1 jam untuk visibilitas maksimal.',
    price: 1000,
    type: 'boost',
    icon: '🚀',
  },
  {
    id: 'banner_galaxy',
    name: 'Banner Galaksi',
    description: 'Hiasi profil Anda dengan pemandangan kosmik yang menakjubkan.',
    price: 50000,
    type: 'banner',
    icon: '🌌',
  },
  {
    id: 'banner_synthwave',
    name: 'Banner Synthwave',
    description: 'Tampilan retro-futuristik dengan matahari terbenam digital.',
    price: 50000,
    type: 'banner',
    icon: '🌇',
  },
];