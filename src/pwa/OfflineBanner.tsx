import { useEffect, useRef, useState } from 'react';

/**
 * Honest connectivity.
 *
 * When the connection drops the app keeps working from cache, and the user needs
 * to know why a listing will not refresh or a post has not sent. Silently
 * failing is what makes people distrust an app; saying "offline" is not a bug
 * report, it is an explanation.
 *
 * "Back online" flashes for two seconds so the change is noticed rather than
 * having the bar simply disappear.
 */
export default function OfflineBanner() {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [showRecovered, setShowRecovered] = useState(false);
  const wasOffline = useRef(!online);

  useEffect(() => {
    const goOffline = () => {
      wasOffline.current = true;
      setOnline(false);
      setShowRecovered(false);
    };

    const goOnline = () => {
      setOnline(true);
      if (wasOffline.current) {
        setShowRecovered(true);
        setTimeout(() => setShowRecovered(false), 2000);
      }
      wasOffline.current = false;
    };

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (online && !showRecovered) return null;

  return (
    <div
      className={`pointer-events-none mx-auto flex w-full max-w-md items-center justify-center gap-2 rounded-xl px-3 py-2 text-[12px] font-medium shadow-sm ${
        online ? 'bg-primary-light text-primary' : 'bg-amber-500/95 text-white'
      }`}
      role="status"
      aria-live="polite"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-primary' : 'bg-white'}`} />
      {online ? 'Back online' : 'You are offline — showing saved content'}
    </div>
  );
}
