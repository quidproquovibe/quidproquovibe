import { useEffect, useState } from 'react';

export interface TelegramWebAppUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TelegramWebAppInstance {
  ready: () => void;
  expand: () => void;
  openLink?: (url: string) => void;
  colorScheme?: 'light' | 'dark';
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramWebAppUser;
    start_param?: string;
  };
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

export function useTelegramWebApp() {
  const [isTelegramEnv, setIsTelegramEnv] = useState(false);
  const [tgUser, setTgUser] = useState<TelegramWebAppUser | null>(null);
  const [initData, setInitData] = useState('');
  const [startParam, setStartParam] = useState('');

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    const rawInitData = webApp?.initData || '';
    const hasTelegramContext = Boolean(rawInitData || webApp?.initDataUnsafe?.user);

    if (webApp && hasTelegramContext) {
      setIsTelegramEnv(true);
      setInitData(rawInitData);
      setStartParam(webApp.initDataUnsafe?.start_param || '');
      try {
        webApp.ready();
        webApp.expand();
        if (webApp.initDataUnsafe?.user) {
          setTgUser(webApp.initDataUnsafe.user);
        }
      } catch {
        // Safe browser fallback outside Telegram client
      }
    }
  }, []);

  const openExternalUrl = (url: string) => {
    if (window.Telegram?.WebApp?.openLink) {
      window.Telegram.WebApp.openLink(url);
      return;
    }
    window.location.href = url;
  };

  return { isTelegramEnv, tgUser, initData, startParam, openExternalUrl };
}
