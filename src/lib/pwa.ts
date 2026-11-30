import { useCallback, useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PwaStatus {
  canInstall: boolean;
  isStandalone: boolean;
  updateReady: boolean;
  promptInstall: () => Promise<void>;
  applyUpdate: () => void;
}

let updateSwFn: ((reloadPage?: boolean) => Promise<void>) | null = null;

export function usePwaStatus(): PwaStatus {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean(nav.standalone)
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = window.matchMedia('(display-mode: standalone)');
    const onDisplayChange = () => setIsStandalone(mq.matches);
    mq.addEventListener?.('change', onDisplayChange);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    let intervalId: number | undefined;
    let regRef: ServiceWorkerRegistration | undefined;

    if ('serviceWorker' in navigator) {
      updateSwFn = registerSW({
        immediate: true,
        onNeedRefresh() {
          setUpdateReady(true);
        },
        onRegisteredSW(_swUrl, reg) {
          regRef = reg;
          if (reg) {
            intervalId = window.setInterval(() => {
              void reg.update();
            }, 5 * 60 * 1000);
          }
        },
      });
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && regRef) {
        void regRef.update();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      mq.removeEventListener?.('change', onDisplayChange);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      document.removeEventListener('visibilitychange', onVisibility);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  const applyUpdate = useCallback(() => {
    if (updateSwFn) {
      void updateSwFn(true);
    } else {
      window.location.reload();
    }
  }, []);

  return {
    canInstall: Boolean(deferredPrompt),
    isStandalone,
    updateReady,
    promptInstall,
    applyUpdate,
  };
}
