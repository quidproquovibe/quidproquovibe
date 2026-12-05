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

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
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
    window.history.pushState({}, '', normalized);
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
            onNavigateAdmin={() => navigate('/admin')}
          />
        </motion.div>
      ) : route === '/app' ? (
        <motion.div
          key="mini-app"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <MiniAppPage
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
