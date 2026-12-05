export type AppRoute = '/' | '/app' | string;

export type PathwayId = 'self-trade' | 'managed-trading' | 'vip';

export type MiniAppTab =
  | 'home'
  | 'trading'
  | 'vip'
  | 'partners'
  | 'quests'
  | 'leadership'
  | 'support';

export interface CryptoAsset {
  symbol: string;
  name: string;
  category: string;
}

export interface CorePillar {
  id: 'trade' | 'earn' | 'lead';
  title: string;
  subtitle: string;
  description: string;
  detail: string;
}

export interface TradingPathway {
  id: PathwayId;
  title: string;
  audience: string;
  status: 'Available' | 'Coming Soon' | 'Invite / Application Only';
  statusNote?: string;
  summary: string;
  features: string[];
  ctaLabel: string;
  disabled?: boolean;
}

export interface JourneyStep {
  number: string;
  title: string;
  description: string;
}

export interface PartnerFeature {
  id: string;
  title: string;
  highlight: string;
  description: string;
  note?: string;
}

export interface NetworkLevel {
  id: string;
  level: number;
  label: string;
  role: string;
  description: string;
  status: string;
}

export interface LeadershipRank {
  id: string;
  name: string;
  tier: number;
  summary: string;
  focus: string;
  accent: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DisclosurePanel {
  id: 'privacy' | 'terms' | 'risk' | 'compensation';
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}
