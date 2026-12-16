import { useEffect } from 'react';
import { registerServiceWorker } from './registerServiceWorker';
import InstallBanner from './InstallBanner';
import UpdateBanner from './UpdateBanner';
import OfflineBanner from './OfflineBanner';

/**
 * The installable-app layer, mounted once around the app.
 *
 * Registration happens here rather than during render of a screen so that every
 * entry point gets it — deep link, invite link, admin redirect — without each
 * one remembering to ask for it.
 *
 * Order matters visually: the top column stacks the update notice above the
 * connectivity bar, and neither is fixed to the same edge as the install
 * banner, so the three can never cover one another or the bottom tabs.
 */
export default function PwaLayer() {
  useEffect(() => {
    void registerServiceWorker();
  }, []);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-3 top-[max(0.5rem,env(safe-area-inset-top))] z-[70] flex flex-col gap-2">
        <UpdateBanner />
        <OfflineBanner />
      </div>
      <InstallBanner />
    </>
  );
}
