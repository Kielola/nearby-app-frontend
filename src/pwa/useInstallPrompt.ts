import { useCallback, useEffect, useState } from 'react';
import { isStandalone } from './registerServiceWorker';

/**
 * `beforeinstallprompt` is Chromium-only and still not in the DOM typings.
 * It fires when Chrome has decided the site is installable — manifest, icons and
 * a worker with a fetch handler all present — and it hands us the event so we can
 * choose when to ask instead of letting the browser interrupt.
 */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const DISMISS_KEY = 'nearby:pwa-install-dismissed';
const DISMISS_DAYS = 14;

/** iOS has no install event at all, so the banner there is instructions, not a button. */
function detectIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  // iPadOS 13+ reports itself as a Mac; the touch points give it away.
  const iPadPretendingToBeMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const iosDevice = /iPhone|iPad|iPod/.test(ua) || iPadPretendingToBeMac;
  // Chrome and Firefox on iOS cannot install anything — only Safari can.
  return iosDevice && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

function readDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const when = Number(raw);
    if (!Number.isFinite(when)) return false;
    return Date.now() - when < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export type InstallPrompt = {
  /** Whether there is anything worth showing. */
  visible: boolean;
  /** True when the only route is Safari's Share menu (instructions, not a prompt). */
  isIos: boolean;
  /** True once the app is already installed — banners must stay silent. */
  isInstalled: boolean;
  install: () => Promise<void>;
  dismiss: () => void;
};

/**
 * Install affordance for the home screen.
 *
 * Deliberately not shown on first paint. A banner over the first screen a person
 * ever sees is an ad; shown after they have used the app, it is a shortcut.
 * Android gets a real one-tap prompt, iOS gets the two steps Safari requires
 * because no API can do it for them.
 */
export function useInstallPrompt(options: { delayMs?: number } = {}): InstallPrompt {
  const delayMs = options.delayMs ?? 12000;

  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(isStandalone());
  const [dismissed, setDismissed] = useState(readDismissed);
  const [settled, setSettled] = useState(false);
  const isIos = detectIos();

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferred(null);
      setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    // Waiting on the timer rather than firing immediately: see the note above.
    const timer = setTimeout(() => setSettled(true), delayMs);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      clearTimeout(timer);
    };
  }, [delayMs]);

  const install = useCallback(async () => {
    if (!deferred) return;
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      // The event can only be used once, whatever the answer.
      setDeferred(null);
      if (choice.outcome === 'dismissed') {
        setDismissed(true);
        try {
          localStorage.setItem(DISMISS_KEY, String(Date.now()));
        } catch {
          /* private mode: the banner simply comes back next visit */
        }
      }
    } catch {
      /* the browser withdrew the prompt — nothing to recover */
    }
  }, [deferred]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }, []);

  const canAsk = Boolean(deferred) || isIos;

  return {
    visible: settled && canAsk && !dismissed && !isInstalled,
    isIos,
    isInstalled,
    install,
    dismiss,
  };
}
