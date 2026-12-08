import { usersApi } from '../../../lib/api/usersApi';
import { marketApi } from '../../market/api';
import {
  clearSignupProfile,
  getSignupProfile,
  hasSignupProfile,
  signupProfilePayload,
} from '../signupProfile';

/**
 * Save what the user told us at registration, now that their account exists.
 *
 * ## Why this is a separate step from creating the account
 *
 * The account is created by Firebase, and the profile lives in our own Postgres
 * behind `PATCH /me`, which needs a valid ID token. Before
 * `createUserWithEmailAndPassword` resolves there is no token to authenticate
 * with, so the two genuinely cannot happen in one request. This runs immediately
 * after, while the new session is live.
 *
 * ## Vendor accounts
 *
 * A person who chose "I sell things" gets a shop created in the same step, with
 * the WhatsApp number they gave. If that second call fails the *account* still
 * exists — they simply have no shop yet, and `POST /market/vendors/me` from the
 * market tab creates one later. Registration is never rolled back for it.
 *
 * ## Why a failure here is not an error the user sees
 *
 * At this point the account is real and the user is signed in. Showing them a
 * failure because their *age* did not save would read as "registration failed"
 * when registration succeeded. So this returns a boolean, and the caller does
 * not surface it.
 *
 * The answers are NOT discarded on failure: `clearSignupProfile` runs only on
 * success, so a failed save leaves the values in the store.
 */
export async function saveSignupProfile(): Promise<boolean> {
  if (!hasSignupProfile()) return false;

  try {
    await usersApi.updateMe(signupProfilePayload());

    // The shop is created only for a vendor account, and only once the profile
    // save has succeeded — a vendor with no name is a shop nobody can find.
    const profile = getSignupProfile();
    if (profile.accountType === 'vendor') {
      await marketApi
        .createVendor({
          displayName: profile.businessName.trim() || profile.displayName.trim(),
          whatsappPhone: profile.whatsappPhone.trim() || undefined,
          town: profile.streetName.trim() || undefined,
        })
        .catch(() => undefined);
    }

    clearSignupProfile();
    return true;
  } catch {
    // Swallowed on purpose — see above. The account exists and the user is in.
    return false;
  }
}
