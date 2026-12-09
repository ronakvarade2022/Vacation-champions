import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App.tsx';
import { isSmartTvOrSingleWindowBrowser } from './utils/smartTvCompatibility';

if (typeof window !== 'undefined') {
  const origConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const firstArg = typeof args[0] === 'string' ? args[0] : '';
    if (
      firstArg.includes('@firebase/firestore') &&
      (firstArg.includes('Could not reach Cloud Firestore backend') ||
        firstArg.includes('operate in offline mode') ||
        firstArg.includes('code=unavailable'))
    ) {
      return;
    }
    origConsoleError(...args);
  };

  // On Smart TV browsers, skip Service Worker caching and unregister any stale SW so TVs
  // always load fresh hashed bundles cleanly without stale-cache blank screens.
  const onSmartTv = Boolean((window as any).__mszIsSmartTv) || isSmartTvOrSingleWindowBrowser();
  if (onSmartTv) {
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker?.getRegistrations) {
        void navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((reg) => {
            void reg.unregister().catch(() => {});
          });
        });
      }
    } catch {
      // Ignore if unsupported
    }
  } else {
    // Register MyStudyZone PWA Service Worker on phones, tablets, and desktop browsers
    try {
      registerSW({
        immediate: true,
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          const triggerUpdateCheck = () => {
            try {
              void registration.update();
            } catch {
              // Ignore transient update check failures
            }
          };
          window.setInterval(triggerUpdateCheck, 30 * 60 * 1000);
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
              triggerUpdateCheck();
            }
          });
        },
        onRegisterError(error) {
          console.debug('[MyStudyZone PWA SW Notice]:', error);
        },
      });
    } catch {
      // Ignore if browser does not support service workers
    }
  }
}

function BootedAppShell() {
  useEffect(() => {
    // Clear the startup watchdog ONLY after React has actually committed visible DOM inside #root
    const markBooted = () => {
      try {
        const rootEl = document.getElementById('root');
        if (rootEl && rootEl.childElementCount > 0) {
          if (typeof (window as any).__mszClearBootWatchdog === 'function') {
            (window as any).__mszClearBootWatchdog();
          }
        }
      } catch {
        // Ignore
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      const rafId = window.requestAnimationFrame(markBooted);
      return () => window.cancelAnimationFrame(rafId);
    }
    const timerId = window.setTimeout(markBooted, 50);
    return () => window.clearTimeout(timerId);
  }, []);

  return <App />;
}

const rootContainer = document.getElementById('root');
if (rootContainer) {
  try {
    createRoot(rootContainer).render(<BootedAppShell />);
  } catch (mountErr) {
    const msg = mountErr instanceof Error ? mountErr.message : String(mountErr || 'Mount error');
    if (typeof window !== 'undefined' && typeof (window as any).__mszShowBootRecovery === 'function') {
      (window as any).__mszShowBootRecovery(`Unable to start workspace (${msg.slice(0, 90)}).`);
    }
  }
}
