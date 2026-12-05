export type QuestCategory = 'onboarding' | 'trading' | 'partner' | 'leadership';

export interface QuestItem {
  id: string;
  category: QuestCategory;
  title: string;
  actionSummary: string;
  rewardLabel: string;
  xp: number;
  commissionNote?: string;
}

export interface EarningScenario {
  id: string;
  actionTitle: string;
  actionSubtitle: string;
  salesCount: number;
  directCommissionUsd: number;
  unlocks: string[];
  rankDirection: string;
}

export const QUEST_ITEMS: QuestItem[] = [
  {
    id: 'q-join-telegram',
    category: 'onboarding',
    title: 'Join the Official Telegram Channel',
    actionSummary:
      'Connect to the quidproquo. announcement and education hub for session schedules and ecosystem updates.',
    rewardLabel: '+50 Ecosystem XP',
    xp: 50,
  },
  {
    id: 'q-select-pathway',
    category: 'onboarding',
    title: 'Select Your Trading Pathway',
    actionSummary:
      'Choose Self-Trade for independent $5,000 simulated evaluation control or subscribe to Managed Trading updates.',
    rewardLabel: '+50 Ecosystem XP',
    xp: 50,
  },
  {
    id: 'q-risk-literacy',
    category: 'onboarding',
    title: 'Complete Transparency & Risk Review',
    actionSummary:
      'Review simulated account mechanics, non-guaranteed earnings terms, and evaluation rules.',
    rewardLabel: '+75 Ecosystem XP',
    xp: 75,
  },
  {
    id: 'q-weekly-session',
    category: 'trading',
    title: 'Attend Weekly 1-Hour Group Support',
    actionSummary:
      'Join the weekly educational group session focused on risk discipline and trade execution.',
    rewardLabel: '+100 Skill XP',
    xp: 100,
  },
  {
    id: 'q-risk-plan',
    category: 'trading',
    title: 'Lock In Your Evaluation Risk Plan',
    actionSummary:
      'Define maximum daily risk and position sizing before trading your $5,000 simulated evaluation.',
    rewardLabel: '+120 Skill XP',
    xp: 120,
  },
  {
    id: 'q-affiliate-register',
    category: 'partner',
    title: 'Activate Free Affiliate Registration',
    actionSummary:
      'Enroll in the retail affiliate program at zero cost—completely separate from paid membership.',
    rewardLabel: '+80 Partner XP',
    xp: 80,
  },
  {
    id: 'q-first-retail-sale',
    category: 'partner',
    title: 'Generate 1 Verified Starter Retail Sale',
    actionSummary:
      'Refer one eligible customer who completes a $50 quidproquo. Starter purchase.',
    rewardLabel: '$10 Direct Commission · +150 XP',
    xp: 150,
    commissionNote: '20% direct retail commission ($10 gross)',
  },
  {
    id: 'q-five-retail-sales',
    category: 'partner',
    title: 'Reach 5 Verified Starter Retail Sales',
    actionSummary:
      'Build consistent retail sharing across five completed $50 Starter customer purchases.',
    rewardLabel: '$50 Direct Commission · +300 XP',
    xp: 300,
    commissionNote: '5 × $10 gross direct commission + Bronze track momentum',
  },
  {
    id: 'q-ten-retail-sales',
    category: 'partner',
    title: 'Reach 10 Verified Starter Retail Sales',
    actionSummary:
      'Achieve ten verified retail sales to build momentum toward Performance Bonus recognition.',
    rewardLabel: '$100 Direct Commission · +500 XP',
    xp: 500,
    commissionNote: '10 × $10 gross direct commission + Performance Bonus progress',
  },
  {
    id: 'q-mentor-member',
    category: 'leadership',
    title: 'Support a New Self-Trade Member',
    actionSummary:
      'Help an onboarded trader navigate weekly educational schedules and evaluation risk guidelines.',
    rewardLabel: '+200 Leadership XP',
    xp: 200,
  },
  {
    id: 'q-market-recap',
    category: 'leadership',
    title: 'Lead a Weekly Community Recap',
    actionSummary:
      'Contribute structured market notes or educational takeaways for your study cohort.',
    rewardLabel: '+250 Leadership XP',
    xp: 250,
  },
];

export const EARNING_SCENARIOS: EarningScenario[] = [
  {
    id: 'starter-trader',
    actionTitle: 'Trade Independently',
    actionSubtitle: 'Start with $50 Self-Trade Starter',
    salesCount: 0,
    directCommissionUsd: 0,
    unlocks: [
      '$5,000 simulated prop evaluation access',
      'Weekly 1-hour group educational support',
      'Eligible trading payouts subject to provider rules',
    ],
    rankDirection: 'Associate Onboarding',
  },
  {
    id: 'first-five',
    actionTitle: 'Refer 5 Retail Sales',
    actionSubtitle: '5 completed $50 Starter sales',
    salesCount: 5,
    directCommissionUsd: 50,
    unlocks: [
      '$50 gross direct commission (20% rate)',
      'Covers the cost of a Starter package via retail sales',
      'Core Associate to Bronze activity progress',
    ],
    rankDirection: 'Bronze Track',
  },
  {
    id: 'ten-sales',
    actionTitle: 'Refer 10 Retail Sales',
    actionSubtitle: '10 completed $50 Starter sales',
    salesCount: 10,
    directCommissionUsd: 100,
    unlocks: [
      '$100 gross direct commission (10 × $10)',
      'Performance Bonus milestone tracking',
      'Silver mentorship & study-group eligibility',
    ],
    rankDirection: 'Silver Track',
  },
  {
    id: 'twenty-five-sales',
    actionTitle: 'Lead & Reach 25 Sales',
    actionSubtitle: '25 completed retail sales + coaching',
    salesCount: 25,
    directCommissionUsd: 250,
    unlocks: [
      '$250 gross direct commission (25 × $10)',
      'Eligible for Performance & Leadership recognition',
      '5-level unilevel sales attribution tracking',
    ],
    rankDirection: 'Gold Track',
  },
];
