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
    description: 'Great for previews and your first 720p HD final renders',
    popular: false,
  },
  {
    id: 'plus',
    productId: 'plus',
    name: 'Plus Pack',
    credits: 200,
    price: 9.99,
    priceString: '$9.99',
    bonusCredits: 20,
    badge: 'Most Popular',
    description: 'Great for weekly creators, includes 20 bonus credits (220 total)',
    popular: true,
  },
  {
    id: 'large',
    productId: 'large',
    name: 'Large Pack',
    credits: 400,
    price: 19.99,
    priceString: '$19.99',
    bonusCredits: 50,
    badge: 'Best Value',
    description: 'For power users and commercial projects, includes 50 bonus credits (450 total)',
    popular: false,
  },
];
