import { useInstallPrompt } from './useInstallPrompt';

/**
 * "Add Nearby to your home screen."
 *
 * Sits above the bottom navigation rather than at the very bottom, so it cannot
 * cover the tab bar it is asking the user to replace. Dismissal is remembered
 * for a fortnight — a prompt that returns on every visit is the reason people
 * ignore prompts.
 */
export default function InstallBanner() {
  const { visible, isIos, isInstalled, install, dismiss } = useInstallPrompt();

  // `isInstalled` is already folded into `visible`, and checked again here on
  // purpose: asking an installed user to install is the one mistake that makes
  // the whole PWA layer look untested.
  if (!visible || isInstalled) return null;

  return (
    <div
      className="fixed inset-x-3 bottom-[88px] z-50 mx-auto max-w-md rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-lg"
      style={{ paddingBottom: 'calc(0.875rem + env(safe-area-inset-bottom, 0px))' }}
      role="dialog"
      aria-label="Install Nearby"
    >
      <div className="flex items-start gap-3">
        <img
          src="/icons/icon-192.png"
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 shrink-0 rounded-xl"
        />

        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-tight text-neutral-900">
            Keep Nearby on your phone
          </p>

          {isIos ? (
            <p className="mt-1 text-[13px] leading-snug text-neutral-600">
              Tap <span className="font-semibold">Share</span> at the bottom of Safari, then{' '}
              <span className="font-semibold">Add to Home Screen</span>.
            </p>
          ) : (
            <p className="mt-1 text-[13px] leading-snug text-neutral-600">
              One tap to install. Opens full screen, works on poor network.
            </p>
          )}

          <div className="mt-2.5 flex items-center gap-2">
            {!isIos && (
              <button
                type="button"
                onClick={() => void install()}
                className="rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-white active:opacity-80"
              >
                Install
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-neutral-500 active:bg-neutral-100"
            >
              {isIos ? 'Got it' : 'Not now'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="-mr-1 -mt-1 rounded-full p-1.5 text-neutral-400 active:bg-neutral-100"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
