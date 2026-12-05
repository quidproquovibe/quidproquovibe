import { useEffect, useState } from 'react';

interface TelegramWebAppUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TelegramWebAppInstance {
  ready: () => void;
  expand: () => void;
  colorScheme?: 'light' | 'dark';
  initDataUnsafe?: {
    user?: TelegramWebAppUser;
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

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (webApp) {
      setIsTelegramEnv(true);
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

  return { isTelegramEnv, tgUser };
}
