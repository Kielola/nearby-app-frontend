import { useEffect, useState } from 'react';
import { registerServiceWorker } from './registerServiceWorker';

/**
 * "A new version is ready."
 *
 * The service worker never calls `skipWaiting()` on its own: swapping the app out
 * from under someone mid-comment loses their words. It waits, this banner tells
 * them, and the reload happens when they agree.
 *
 * Only shown when a previous worker was already controlling the page — a first
 * install is not an update.
 */
export default function UpdateBanner() {
  const [ready, setReady] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const onAvailable = () => setReady(true);
    window.addEventListener('nearby:update-available', onAvailable);
    return () => window.removeEventListener('nearby:update-available', onAvailable);
  }, []);

  useEffect(() => {
    if (!applying) return;
    let reloaded = false;
    const onControllerChange = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker?.addEventListener('controllerchange', onControllerChange);

    // Belt and braces: if the browser never fires controllerchange (it does not
    // in a few webviews), the user should still not be stuck on a dead button.
    const timer = setTimeout(onControllerChange, 2500);

    return () => {
      clearTimeout(timer);
      navigator.serviceWorker?.removeEventListener('controllerchange', onControllerChange);
    };
  }, [applying]);

  const apply = async () => {
    setApplying(true);
    const registration = await registerServiceWorker();
    const waiting = registration?.waiting;
    if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' });
    else window.location.reload();
  };

  if (!ready) return null;

  return (
    <div className="pointer-events-auto mx-auto flex w-full max-w-md items-center gap-3 rounded-xl bg-neutral-900 px-3.5 py-2.5 text-white shadow-lg">
      <span className="text-[13px] font-medium leading-tight">A new version of Nearby is ready.</span>
      <button
        type="button"
        onClick={() => void apply()}
        disabled={applying}
        className="ml-auto shrink-0 rounded-lg bg-white/15 px-3 py-1.5 text-[12px] font-semibold disabled:opacity-60"
      >
        {applying ? 'Updating…' : 'Refresh'}
      </button>
      <button
        type="button"
        onClick={() => setReady(false)}
        aria-label="Dismiss"
        className="shrink-0 rounded-full p-1 text-white/60"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
