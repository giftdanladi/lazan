export type PlanTier = 'Basic' | 'Pro' | 'Premium' | 'monthly' | 'yearly' | 'lifetime';

export interface Plan {
  id: PlanTier;
  storeProductId: string;
  name: string;
  price: number;
  priceString: string;
  pricePeriod: string;
  priceMonthly: number;
  priceAnnualMonthly: number;
  badge?: string;
  isPopular?: boolean;
  videoLimit: string;
  maxDurationSeconds: number;
  maxDurationLabel: string;
  resolution: string;
  features: string[];
  ctaLabel: string;
}

export const SUBSCRIPTION_PLANS: Plan[] = [
  {
    id: 'monthly',
    storeProductId: 'monthly',
    name: 'Lazan Pro Monthly',
    price: 19.99,
    priceString: '$19.99',
    pricePeriod: '/ month',
    priceMonthly: 19.99,
    priceAnnualMonthly: 19.99,
    videoLimit: 'Unlimited Pro Generations',
    maxDurationSeconds: 15,
    maxDurationLabel: 'Up to 15 sec',
    resolution: '1080p Full HD',
    isPopular: false,
    features: [
      'Full access to all 9 cinematic styles',
      'Crisp 1080p Full HD video diffusion',
      'Scene-by-scene script director',
      '2x faster priority rendering queue',
      'Advanced spatial accents & voices',
      'Commercial usage license included',
    ],
    ctaLabel: 'Choose Monthly',
  },
  {
    id: 'yearly',
    storeProductId: 'yearly',
    name: 'Lazan Pro Annual',
    price: 159.99,
    priceString: '$159.99',
    pricePeriod: '/ year ($13.33/mo)',
    priceMonthly: 19.99,
    priceAnnualMonthly: 13.33,
    badge: 'SAVE 33% • BEST VALUE',
    isPopular: true,
    videoLimit: 'Unlimited Pro Generations',
    maxDurationSeconds: 15,
    maxDurationLabel: 'Up to 15 sec',
    resolution: '1080p Full HD',
    features: [
      'All Pro Monthly features included',
      'Billed annually at $159.99 ($13.33/mo)',
      'Save $79.89 each year (~33% discount)',
      'First access to next-gen AI diffusion models',
      'VIP priority rendering queue',
      'Full screenplay storyboard studio',
    ],
    ctaLabel: 'Choose Annual',
  },
  {
    id: 'lifetime',
    storeProductId: 'lifetime',
    name: 'Lazan Pro Lifetime',
    price: 149.99,
    priceString: '$149.99',
    pricePeriod: 'one-time purchase',
    priceMonthly: 149.99,
    priceAnnualMonthly: 149.99,
    badge: 'PAY ONCE • LIFETIME ACCESS',
    isPopular: false,
    videoLimit: 'Unlimited Pro Generations Forever',
    maxDurationSeconds: 15,
    maxDurationLabel: 'Up to 15 sec',
    resolution: '1080p Full HD',
    features: [
      'Pay once, yours forever — zero recurring renewals',
      'All future Lazan Pro features & AI updates',
      'Crisp 1080p Full HD video diffusion',
      'VIP priority generation queue',
      'Complete multi-scene storyboard studio',
      'Perpetual commercial usage license',
    ],
    ctaLabel: 'Choose Lifetime',
  },
];

export interface VideoDurationOption {
  id: string;
  seconds: number;
  label: string;
  description: string;
  minPlan: PlanTier;
  creditCost: number;
}

export const DURATION_OPTIONS: VideoDurationOption[] = [
  {
    id: '5s',
    seconds: 5,
    label: '5 sec',
    description: 'High-energy hook, ideal for reels & b-roll',
    minPlan: 'Basic',
    creditCost: 10,
  },
  {
    id: '10s',
    seconds: 10,
    label: '10 sec',
    description: 'Standard cinematic AI diffusion scene',
    minPlan: 'Basic',
    creditCost: 20,
  },
  {
    id: '15s',
    seconds: 15,
    label: '15 sec',
    description: 'Extended scene beat with rich camera pacing',
    minPlan: 'Pro',
    creditCost: 30,
  },
];
