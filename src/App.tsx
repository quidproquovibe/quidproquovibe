/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { LandingPage } from './pages/LandingPage';
import { MiniAppPage } from './pages/MiniAppPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useReducedMotion } from './hooks/useReducedMotion';

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function normalizePath(pathname: string): string {
  let clean = pathname || '/';
  if (BASE_PREFIX && clean.startsWith(BASE_PREFIX)) {
    clean = clean.slice(BASE_PREFIX.length) || '/';
  }
  if (!clean.startsWith('/')) clean = `/${clean}`;
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean || '/';
}

function buildRouteUrl(routePath: string): string {
  if (!BASE_PREFIX) return routePath;
  return routePath === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${routePath}`;
}

export default function App() {
  const [route, setRoute] = useState<string>(() =>
    normalizePath(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (target: string) => {
    const normalized = normalizePath(target);
    if (normalized === route) return;
    window.history.pushState({}, '', buildRouteUrl(normalized));
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <AnimatePresence mode="wait">
      {route === '/' ? (
        <motion.div
          key="landing"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <LandingPage
            onNavigateApp={() => navigate('/app')}
            onNavigateVip={() => navigate('/vip')}
            onNavigateAdmin={() => navigate('/admin')}
          />
        </motion.div>
      ) : route === '/app' || route === '/vip' ? (
        <motion.div
          key="mini-app"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <MiniAppPage
            initialTab={route === '/vip' ? 'vip' : 'home'}
            onBackToSite={() => navigate('/')}
            onGoAdmin={() => navigate('/admin')}
          />
        </motion.div>
      ) : route === '/admin' ? (
        <motion.div
          key="admin-console"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <AdminConsolePage
            onBackToSite={() => navigate('/')}
            onGoApp={() => navigate('/app')}
          />
        </motion.div>
      ) : (
        <motion.div
          key="not-found"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <NotFoundPage
            onGoHome={() => navigate('/')}
            onGoApp={() => navigate('/app')}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
