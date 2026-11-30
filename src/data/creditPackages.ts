export interface CreditPackage {
  id: string;
  productId: string;
  name: string;
  credits: number;
  price: number;
  priceString: string;
  bonusCredits?: number;
  badge?: string;
  description: string;
  popular?: boolean;
}

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: 'starter',
    productId: 'starter',
    name: 'Starter Pack',
    credits: 100,
    price: 4.99,
    priceString: '$4.99',
    description: 'Perfect for quick tests and generating ~4 full HD videos',
    popular: false,
  },
  {
    id: 'plus',
    productId: 'plus',
    name: 'Plus Pack',
    credits: 250,
    price: 9.99,
    priceString: '$9.99',
    bonusCredits: 25,
    badge: 'Most Popular',
    description: 'Great for weekly creators, includes 25 bonus credits (275 total)',
    popular: true,
  },
  {
    id: 'large',
    productId: 'large',
    name: 'Large Pack',
    credits: 600,
    price: 19.99,
    priceString: '$19.99',
    bonusCredits: 100,
    badge: 'Best Value',
    description: 'For power users and commercial projects, includes 100 bonus credits (700 total)',
    popular: false,
  },
];
