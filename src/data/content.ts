import {
  CorePillar,
  CryptoAsset,
  DisclosurePanel,
  FaqItem,
  JourneyStep,
  LeadershipRank,
  NetworkLevel,
  PartnerFeature,
  TradingPathway,
} from '../types';

export const CRYPTO_ASSETS: CryptoAsset[] = [
  { symbol: 'BTC', name: 'Bitcoin', category: 'Layer 1' },
  { symbol: 'ETH', name: 'Ethereum', category: 'Smart Contracts' },
  { symbol: 'SOL', name: 'Solana', category: 'High Throughput' },
  { symbol: 'HYPE', name: 'Hyperliquid', category: 'Perp Liquidity' },
  { symbol: 'BNB', name: 'BNB Chain', category: 'Ecosystem' },
  { symbol: 'XRP', name: 'Ripple', category: 'Settlement' },
  { symbol: 'AVAX', name: 'Avalanche', category: 'Subnets' },
  { symbol: 'LINK', name: 'Chainlink', category: 'Oracles' },
];

export const CORE_PILLARS: CorePillar[] = [
  {
    id: 'trade',
    title: 'TRADE',
    subtitle: 'Skill-First Prop Access',
    description:
      'Access simulated prop trading evaluations and develop disciplined execution in structured market environments.',
    detail: '$5,000 evaluation access paired with weekly educational group support.',
  },
  {
    id: 'earn',
    title: 'EARN',
    subtitle: 'Retail Value Attribution',
    description:
      'Earn eligible commissions through genuine retail sales and measurable value creation across the ecosystem.',
    detail: '20% direct retail commission ($10 per completed $50 starter sale).',
  },
  {
    id: 'lead',
    title: 'LEAD',
    subtitle: 'Mentorship & Stewardship',
    description:
      'Develop leadership capabilities, mentor emerging traders, and support productive, compliant retail teams.',
    detail: 'Progression built on verified retail productivity and genuine support.',
  },
];

export const TRADING_PATHWAYS: TradingPathway[] = [
  {
    id: 'self-trade',
    title: 'Self-Trade',
    audience: 'For independent traders',
    status: 'Available',
    summary:
      'Maintain complete decision-making authority over your evaluation account on a 100% on-chain, fully decentralized prop firm while building consistency alongside weekly group coaching.',
    features: [
      '$50 one-time starter package',
      '$5,000 simulated prop trading evaluation',
      'Redirected to a 100% on-chain, fully decentralized prop firm upon activation',
      'Customer controls their own trading',
      'Weekly one-hour educational group support',
      'Telegram community access',
      'Eligible trading payouts subject to provider rules',
      'Optional free affiliate registration',
    ],
    ctaLabel: 'Explore Self-Trade',
  },
  {
    id: 'managed-trading',
    title: 'Managed Trading',
    audience: 'For participants interested in an authorized managed trading service',
    status: 'Coming Soon',
    statusNote: 'COMING SOON — AUTHORIZATION PENDING',
    summary:
      'A future pathway designed around transparent reporting and authorized account oversight once formal provider authorization is finalized.',
    features: [
      'Company-managed trading',
      'Account performance dashboard',
      'Transparent performance reporting',
      'Conditional performance-based benefits',
      'Optional affiliate participation',
    ],
    ctaLabel: 'Explore Managed Trading',
    disabled: true,
  },
  {
    id: 'vip',
    title: 'VIP Reserve',
    audience: 'For private reserve capital partners & high-conviction stewards',
    status: 'Invite / Application Only',
    statusNote: 'PRIVATE RESERVE · BY APPLICATION',
    summary:
      'Bespoke capital allocation tracking, live cycle payout countdowns, priority USDC-ARB20 settlement, and private market & internal intelligence briefings.',
    features: [
      'Capital infusion & net % return ledger',
      'Live cycle payout countdown & priority settlement',
      'Private VIP invite & referral attribution circle',
      'Curated market highlights & internal desk news',
      'Direct concierge review upon vetting approval',
    ],
    ctaLabel: 'Apply for VIP Access',
  },
];

export const HOW_IT_WORKS_STEPS: JourneyStep[] = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Learn about quidproquo. and explore how trading education, simulated evaluations, and retail partnerships fit together.',
  },
  {
    number: '02',
    title: 'Choose',
    description:
      'Select the Self-Trade evaluation pathway or register your interest for future Managed Trading updates.',
  },
  {
    number: '03',
    title: 'Get Started',
    description:
      'Complete your member onboarding and join our official Telegram community hub.',
  },
  {
    number: '04',
    title: 'Develop',
    description:
      'Strengthen risk discipline, review setups, and attend weekly one-hour educational group sessions.',
  },
  {
    number: '05',
    title: 'Grow',
    description:
      'Optionally participate in our free-to-join retail affiliate program and grow through genuine customer value.',
  },
];

export const PARTNER_FEATURES: PartnerFeature[] = [
  {
    id: 'direct-retail',
    title: 'DIRECT RETAIL COMMISSIONS',
    highlight: '20% Rate · $10 per $50 sale',
    description:
      'Earn $10 gross direct commission for every eligible completed $50 quidproquo. Starter retail sale you generate.',
  },
  {
    id: 'unilevel-network',
    title: 'UNILEVEL NETWORK',
    highlight: 'Five-level attribution architecture',
    description:
      'Structured across five attribution levels for retail sales tracking. Indirect compensation remains inactive until formal activation.',
  },
  {
    id: 'performance-bonuses',
    title: 'PERFORMANCE BONUSES',
    highlight: 'Verified sales milestones',
    description:
      'Recognition and incentives tied strictly to verified retail customer sales achievements and retention quality.',
  },
  {
    id: 'leadership-rewards',
    title: 'LEADERSHIP REWARDS',
    highlight: 'Training & team stewardship',
    description:
      'Incentives structured around genuine leadership, trader education, and active community support contributions.',
  },
];

export const NETWORK_LEVELS: NetworkLevel[] = [
  {
    id: 'partner',
    level: 0,
    label: 'Partner',
    role: 'Direct Origin',
    description: '20% direct retail commission ($10 per eligible completed $50 sale).',
    status: 'Active Direct Rate',
  },
  {
    id: 'level-1',
    level: 1,
    label: 'Level 1',
    role: 'First Attribution Tier',
    description: 'Tracks verified retail sales generated by directly referred partners.',
    status: 'Awaiting Activation',
  },
  {
    id: 'level-2',
    level: 2,
    label: 'Level 2',
    role: 'Second Attribution Tier',
    description: 'Tracks retail customer activity across second-tier partner teams.',
    status: 'Awaiting Activation',
  },
  {
    id: 'level-3',
    level: 3,
    label: 'Level 3',
    role: 'Third Attribution Tier',
    description: 'Connects emerging team leaders supporting structured trading education.',
    status: 'Awaiting Activation',
  },
  {
    id: 'level-4',
    level: 4,
    label: 'Level 4',
    role: 'Fourth Attribution Tier',
    description: 'Supports wider regional community builders and study cohorts.',
    status: 'Awaiting Activation',
  },
  {
    id: 'level-5',
    level: 5,
    label: 'Level 5',
    role: 'Fifth Attribution Tier',
    description: 'Extends long-term attribution across mature, compliant retail organizations.',
    status: 'Awaiting Activation',
  },
];

export const LEADERSHIP_RANKS: LeadershipRank[] = [
  {
    id: 'associate',
    name: 'Associate',
    tier: 1,
    summary: 'Foundation tier for members beginning verified retail participation.',
    focus: 'Personal retail onboarding and core product fluency.',
    accent: '#9DBABC',
  },
  {
    id: 'bronze',
    name: 'Bronze',
    tier: 2,
    summary: 'Consistent direct retail contributors supporting new members.',
    focus: 'Consistent retail sharing and community participation.',
    accent: '#CD9B72',
  },
  {
    id: 'silver',
    name: 'Silver',
    tier: 3,
    summary: 'Emerging mentors guiding independent traders in weekly sessions.',
    focus: 'Peer accountability and onboarding support.',
    accent: '#CBD5E1',
  },
  {
    id: 'gold',
    name: 'Gold',
    tier: 4,
    summary: 'Established builders fostering disciplined trading and retail standards.',
    focus: 'Structured coaching habits and regional coordination.',
    accent: '#E6C67A',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    tier: 5,
    summary: 'Senior leaders cultivating resilient, education-driven communities.',
    focus: 'Cross-team mentorship and sustainable retail leadership.',
    accent: '#BDE9E7',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    tier: 6,
    summary: 'Pinnacle stewardship anchored in long-term ecosystem integrity.',
    focus: 'Ecosystem stewardship, standards, and executive mentorship.',
    accent: '#68C9CD',
  },
];

export const TRANSPARENCY_ITEMS = [
  {
    title: 'Simulated Prop Trading Accounts',
    description:
      'The $5,000 evaluation account included in the quidproquo. Starter package is a simulated trading environment used to evaluate discipline and risk management. It does not represent deposited customer capital.',
  },
  {
    title: 'Trading vs. Retail Affiliate Commissions',
    description:
      'Eligible trading payouts come strictly from meeting evaluation provider rules in your trading account. Affiliate commissions stem exclusively from genuine completed retail sales of the $50 Starter package.',
  },
  {
    title: 'Trading Risk & Non-Guaranteed Earnings',
    description:
      'Trading financial markets involves substantial risk of loss and is not suitable for every participant. Neither trading performance nor affiliate participation guarantees earnings or passive income.',
  },
  {
    title: 'Free & Separate Affiliate Registration',
    description:
      'Registering as an affiliate partner is completely free and never requires purchasing a membership package. Partners are never compensated merely for recruiting people or self-purchasing.',
  },
  {
    title: 'Managed Trading Authorization',
    description:
      'Managed Trading is a future pathway currently awaiting formal provider authorization. No third-party account management or deposits are accepted for Managed Trading at this stage.',
  },
  {
    title: 'Evaluation Rules & Replacement Policy',
    description:
      'All evaluation metrics, drawdown limits, and payout eligibility follow the prop provider’s official rulebook. There are no mandatory renewals and no free replacement accounts.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-qpq',
    question: 'What is quidproquo?',
    answer:
      'quidproquo. is a trader development and partnership ecosystem that connects simulated prop trading evaluation access, weekly group education, community support, and an optional retail affiliate program under the guiding principle of mutual value creation.',
  },
  {
    id: 'meaning',
    question: 'What does quid pro quo mean?',
    answer:
      'Quid pro quo is a Latin phrase meaning "something for something." Within our ecosystem, it stands for Value for value: meaningful opportunities are built through genuine contribution, skill development, effort, and real retail service.',
  },
  {
    id: 'included-50',
    question: 'What is included in the $50 package?',
    answer:
      'The quidproquo. Starter package ($50 USD one-time purchase) includes a $5,000 simulated prop trading evaluation, weekly one-hour educational group support, official Telegram community access, structured trading education, and member dashboard access—with no mandatory renewals.',
  },
  {
    id: 'real-capital',
    question: 'Is the $5,000 account real deposited capital?',
    answer:
      'No. The $5,000 balance is a simulated prop trading evaluation account designed to assess risk management and trading consistency. It is not a cash deposit, brokerage account, or guaranteed capital allocation.',
  },
  {
    id: 'self-trade',
    question: 'Can I trade my own account?',
    answer:
      'Yes. With the Self-Trade pathway, you retain full control over your own simulated evaluation account, strategy, and trade execution while receiving weekly one-hour group educational support.',
  },
  {
    id: 'manage-account',
    question: 'Can quidproquo manage my account?',
    answer:
      'Not currently. Managed Trading is listed as Coming Soon while awaiting formal authorization. quidproquo. does not accept customer funds for managed trading or imply third-party management authorization from any prop firm.',
  },
  {
    id: 'earnings-guaranteed',
    question: 'Are earnings guaranteed?',
    answer:
      'No. Trading results depend entirely on market conditions, skill, and adherence to provider rules. Affiliate commissions depend strictly on genuine completed retail sales. There is no guaranteed income or passive return.',
  },
  {
    id: 'partner-program',
    question: 'How does the partner program work?',
    answer:
      'Approved affiliates can earn a 20% direct retail commission ($10 gross per eligible completed $50 Starter retail sale). Indirect unilevel attribution levels are structured for future activation and remain inactive until formally approved.',
  },
  {
    id: 'free-affiliate',
    question: 'Do I need to purchase a membership to become an affiliate?',
    answer:
      'No. Affiliate registration is free and separate from the paid Starter membership. Compensation is tied strictly to verified retail sales—never to recruitment alone or artificial self-purchases.',
  },
  {
    id: 'fail-eval',
    question: 'What happens if I fail the evaluation?',
    answer:
      'If an evaluation breaches the provider’s drawdown or risk parameters, that evaluation account ends according to provider rules. There are no mandatory subscription renewals and no free replacement accounts.',
  },
  {
    id: 'mini-app-access',
    question: 'Where can I access the Telegram Mini App?',
    answer:
      'You can launch the web interface directly at /app from any desktop or mobile browser, or open it seamlessly inside Telegram once connected via our official Telegram community channel.',
  },
];

export const DISCLOSURE_PANELS: DisclosurePanel[] = [
  {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'Current Version',
    sections: [
      {
        heading: 'Data Collection Scope',
        body: 'quidproquo. collects only the contact details voluntarily submitted when registering interest or interacting with our community channels. No sensitive payment card numbers or brokerage credentials are collected on this site.',
      },
      {
        heading: 'Use of Information',
        body: 'Submitted details are used solely to share onboarding updates, educational session schedules, and ecosystem announcements via our official communication channels.',
      },
      {
        heading: 'Third-Party Platforms',
        body: 'Community interactions on Telegram and Facebook are governed by those respective platforms’ privacy terms alongside quidproquo. community guidelines.',
      },
    ],
  },
  {
    id: 'terms',
    title: 'Terms of Participation',
    updated: 'Current Version',
    sections: [
      {
        heading: 'Ecosystem Access',
        body: 'The quidproquo. Starter package is a one-time $50 USD digital educational and simulated evaluation access package without mandatory recurring fees.',
      },
      {
        heading: 'Evaluation Conduct',
        body: 'Participants using the Self-Trade pathway must abide by all risk parameters, permitted instrument rules, and prohibited practice policies set by the evaluation provider.',
      },
      {
        heading: 'Service Availability',
        body: 'Managed Trading and indirect network features marked as Coming Soon or awaiting activation are not active for live enrollment or payout.',
      },
    ],
  },
  {
    id: 'risk',
    title: 'Risk Disclosure',
    updated: 'Current Version',
    sections: [
      {
        heading: 'Market & Trading Risk',
        body: 'Trading currencies, digital assets, and derivatives carries a high level of risk and may result in the loss of evaluation eligibility. Simulated performance does not guarantee future live market results.',
      },
      {
        heading: 'Simulated Account Clarification',
        body: 'All $5,000 Starter evaluation accounts operate in simulated market environments. Simulated balances are not cash deposits and cannot be withdrawn as principal.',
      },
      {
        heading: 'No Investment Advice',
        body: 'Weekly educational group support and community discussions are strictly for educational purposes and do not constitute personalized financial, tax, or investment advice.',
      },
    ],
  },
  {
    id: 'compensation',
    title: 'Compensation Disclosure',
    updated: 'Current Version',
    sections: [
      {
        heading: 'Direct Retail Basis',
        body: 'Direct retail commissions of 20% ($10 gross per $50 Starter sale) are payable only on verified, completed, non-refunded retail purchases by genuine customers.',
      },
      {
        heading: 'Zero Recruitment Compensation',
        body: 'Affiliates never earn commissions solely for enrolling new participants, and no membership purchase is required to register as an affiliate.',
      },
      {
        heading: 'Indirect Network Status',
        body: 'Five-level unilevel attribution and rank rewards are structured around retail productivity and leadership contributions. Indirect payout rates are not active until formal program activation.',
      },
    ],
  },
];
