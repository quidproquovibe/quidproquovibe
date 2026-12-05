# quidproquo.

**Trade. Earn. Lead.**  
*One ecosystem. Multiple opportunities.*

A modern fintech and trader development website with a connected Telegram Mini App accessible at `/app`.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (Aqua Splash palette `#68C9CD` / `#08191D`)
- **3D & Motion**: Three.js (PBR WebGL hero), GSAP ScrollTrigger, Motion (Framer Motion), Lenis smooth scroll
- **Icons**: Lucide React

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` to customize environment variables:

```env
VITE_SOCIAL_TELEGRAM_URL="https://t.me/+8tHk1CwKIIszZjBl"
VITE_SOCIAL_FACEBOOK_URL=""
VITE_TELEGRAM_BOT_USERNAME=""
VITE_SUPABASE_URL=""
VITE_SUPABASE_ANON_KEY=""
VITE_MARKET_DATA_ENDPOINT=""
```

## Netlify Deployment

`netlify.toml` is pre-configured with `npm run build`, publish directory `dist`, and SPA routing (`/* -> /index.html` status 200) so `/app` resolves directly.
