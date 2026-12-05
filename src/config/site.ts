export const SITE_CONFIG = {
  brandName: 'quidproquo.',
  tagline: 'Trade. Earn. Lead.',
  supportingTagline: 'One ecosystem. Multiple opportunities.',
  philosophy: 'Value for value.',
  latinMeaning: 'Something for something.',
  pricing: {
    packageName: 'quidproquo. Starter',
    priceUsd: 50,
    evaluationSizeUsd: 5000,
    directCommissionUsd: 10,
    directCommissionRatePercent: 20,
  },
  payment: {
    asset: 'USDC',
    network: 'Arbitrum One (ARB20)',
    networkCode: 'USDC-ARB20',
    amountUsd: 50,
    address: '0xf42207da7bc0aa6720d9e21be23ff2c5556afa39',
  },
  selfTradeProvider: {
    name: 'Iceberg',
    referralUrl:
      import.meta.env.VITE_ICEBERG_REFERRAL_URL ||
      'https://app.iceberg.cash/ICEBERGPH',
    description: '100% on-chain, fully decentralized prop firm',
  },
  social: {
    websiteUrl:
      typeof window !== 'undefined'
        ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}`
        : '/',
    telegramUrl:
      import.meta.env.VITE_SOCIAL_TELEGRAM_URL || 'https://t.me/+8tHk1CwKIIszZjBl',
    facebookUrl: import.meta.env.VITE_SOCIAL_FACEBOOK_URL || '',
    telegramBotUsername:
      import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'quidproquoglobalbot',
  },
  integrations: {
    telegramAuthEndpoint:
      import.meta.env.VITE_TELEGRAM_AUTH_ENDPOINT ||
      'https://quidproquotelegram.cold-union-1cd5.workers.dev',
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
    marketDataEndpoint: import.meta.env.VITE_MARKET_DATA_ENDPOINT || '',
  },
} as const;
