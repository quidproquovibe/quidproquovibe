/**
 * Cloudflare Worker: quidproquo. Telegram Bot Webhook + Mini App Auth Bridge
 *
 * Endpoints:
 *   GET  /               -> Health check
 *   POST /webhook        -> Replies to Telegram /start (with optional ?start=QPQ... code)
 *                           with a welcome message + inline "Launch quidproquo." Mini App button
 *   POST /auth/telegram  -> Cryptographically verifies Telegram WebApp initData and mints
 *                           a Firebase Auth Custom Token (RS256) for 1-tap Mini App sign-in
 *
 * Required Cloudflare Worker Secrets (Dashboard -> Settings -> Variables & Secrets):
 *   TELEGRAM_BOT_TOKEN       - Bot token from @BotFather
 *   FIREBASE_CLIENT_EMAIL    - service_account.client_email from Firebase Service Account JSON
 *   FIREBASE_PRIVATE_KEY     - service_account.private_key from Firebase Service Account JSON
 *
 * Optional Variables / Secrets:
 *   MINI_APP_URL             - Defaults to "https://quidproquovibe.github.io/quidproquovibe/app"
 *   COMMUNITY_CHANNEL_URL    - Defaults to "https://t.me/+8tHk1CwKIIszZjBl"
 *   ALLOWED_ORIGIN           - Defaults to "https://quidproquovibe.github.io"
 *   TELEGRAM_WEBHOOK_SECRET  - Optional secret header check for /webhook
 */

const DEFAULT_MINI_APP_URL = 'https://quidproquovibe.github.io/quidproquovibe/app';
const DEFAULT_CHANNEL_URL = 'https://t.me/+8tHk1CwKIIszZjBl';
const DEFAULT_ALLOWED_ORIGIN = 'https://quidproquovibe.github.io';
const FIREBASE_TOKEN_AUDIENCE =
  'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit';

const encoder = new TextEncoder();

function buildCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowedList = (env.ALLOWED_ORIGIN || DEFAULT_ALLOWED_ORIGIN)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowOrigin =
    allowedList.includes('*') || allowedList.includes(origin)
      ? origin || allowedList[0]
      : allowedList[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

function base64UrlEncodeBytes(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlEncodeString(str) {
  return base64UrlEncodeBytes(encoder.encode(str));
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function pemToArrayBuffer(pem) {
  const normalized = pem.replace(/\\n/g, '\n');
  const body = normalized
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function hmacSha256(keyBytes, messageStr) {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(messageStr));
}

async function verifyTelegramInitData(initData, botToken) {
  const params = new URLSearchParams(initData);
  const hash = (params.get('hash') || '').toLowerCase();
  if (!hash) {
    throw new Error('Missing Telegram initData hash.');
  }

  const authDate = Number(params.get('auth_date') || '0');
  const nowSec = Math.floor(Date.now() / 1000);
  if (!authDate || nowSec - authDate > 86400 || authDate - nowSec > 300) {
    throw new Error('Telegram session expired. Please reopen the Mini App.');
  }

  params.delete('hash');
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secretKeyBuf = await hmacSha256(encoder.encode('WebAppData'), botToken);
  const computedHex = toHex(await hmacSha256(secretKeyBuf, dataCheckString));

  if (!timingSafeEqual(computedHex, hash)) {
    throw new Error('Invalid Telegram signature.');
  }

  const rawUser = params.get('user');
  if (!rawUser) {
    throw new Error('Missing Telegram user payload.');
  }
  const user = JSON.parse(rawUser);
  if (!user || !user.id) {
    throw new Error('Invalid Telegram user ID.');
  }

  return {
    user,
    startParam: params.get('start_param') || '',
  };
}

async function createFirebaseCustomToken({ clientEmail, privateKeyPem, uid, claims }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const headerB64 = base64UrlEncodeString(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncodeString(
    JSON.stringify({
      iss: clientEmail,
      sub: clientEmail,
      aud: FIREBASE_TOKEN_AUDIENCE,
      iat: nowSec,
      exp: nowSec + 3600,
      uid,
      claims,
    })
  );

  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(privateKeyPem),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    encoder.encode(signingInput)
  );
  return `${signingInput}.${base64UrlEncodeBytes(new Uint8Array(sig))}`;
}

function normalizeRefCode(raw) {
  const clean = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return /^QPQ[A-Z0-9]{2,17}$/.test(clean) ? clean : '';
}

async function handleTelegramWebhook(request, env) {
  if (env.TELEGRAM_WEBHOOK_SECRET) {
    const headerSecret = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
    if (headerSecret !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response('Unauthorized', { status: 401 });
    }
  }

  const update = await request.json().catch(() => null);
  const message = update?.message;
  const text = (message?.text || '').trim();
  const chatId = message?.chat?.id;

  if (!chatId || !text) {
    return new Response('OK', { status: 200 });
  }

  const startMatch = text.match(/^\/start(?:\s+(\S+))?/i);
  const helpOrApp = /^\/(app|help)\b/i.test(text);

  if (!startMatch && !helpOrApp) {
    return new Response('OK', { status: 200 });
  }

  const baseAppUrl = env.MINI_APP_URL || DEFAULT_MINI_APP_URL;
  const channelUrl = env.COMMUNITY_CHANNEL_URL || DEFAULT_CHANNEL_URL;
  const refCode = startMatch?.[1] ? normalizeRefCode(startMatch[1]) : '';
  const launchUrl = refCode ? `${baseAppUrl}?ref=${refCode}` : baseAppUrl;

  const welcomeText = [
    'Welcome to quidproquo.',
    '',
    'Trade. Earn. Lead.',
    'Value for value.',
    '',
    refCode
      ? `Sponsor code ${refCode} detected and ready for your registration.`
      : 'Tap below to launch the quidproquo. Mini App—access trading pathways, quests, and your personal referral link.',
  ].join('\n');

  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: welcomeText,
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Launch quidproquo.', web_app: { url: launchUrl } }],
          [{ text: 'Join Community Channel', url: channelUrl }],
        ],
      },
    }),
  });

  return new Response('OK', { status: 200 });
}

export default {
  async fetch(request, env) {
    const corsHeaders = buildCorsHeaders(request, env);
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method === 'GET' && url.pathname === '/') {
      return jsonResponse({ ok: true, service: 'quidproquo-telegram-worker' }, 200, corsHeaders);
    }

    if (request.method === 'POST' && url.pathname === '/webhook') {
      if (!env.TELEGRAM_BOT_TOKEN) {
        return new Response('Missing TELEGRAM_BOT_TOKEN', { status: 500 });
      }
      return handleTelegramWebhook(request, env);
    }

    if (request.method === 'POST' && url.pathname === '/auth/telegram') {
      try {
        if (!env.TELEGRAM_BOT_TOKEN) {
          return jsonResponse(
            { error: 'TELEGRAM_BOT_TOKEN secret is not configured in Cloudflare yet.' },
            500,
            corsHeaders
          );
        }

        const body = await request.json().catch(() => ({}));
        const initData = typeof body.initData === 'string' ? body.initData : '';
        if (!initData) {
          return jsonResponse({ error: 'Missing initData.' }, 400, corsHeaders);
        }

        const { user, startParam } = await verifyTelegramInitData(
          initData,
          env.TELEGRAM_BOT_TOKEN
        );

        let token = null;
        if (env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) {
          token = await createFirebaseCustomToken({
            clientEmail: env.FIREBASE_CLIENT_EMAIL,
            privateKeyPem: env.FIREBASE_PRIVATE_KEY,
            uid: `tg_${user.id}`,
            claims: {
              telegram_verified: true,
              telegram_id: String(user.id),
              telegram_username: user.username ? String(user.username) : '',
            },
          });
        }

        return jsonResponse(
          {
            verified: true,
            ...(token ? { token } : {}),
            user: {
              id: user.id,
              firstName: user.first_name || '',
              lastName: user.last_name || '',
              username: user.username || '',
            },
            startParam: normalizeRefCode(startParam),
          },
          200,
          corsHeaders
        );
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Telegram verification failed.' },
          401,
          corsHeaders
        );
      }
    }

    return jsonResponse({ error: 'Not found' }, 404, corsHeaders);
  },
};
