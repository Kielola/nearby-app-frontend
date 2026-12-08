import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Star,
  BadgeCheck,
  Loader2,
  MapPin,
  UserPlus,
  UserCheck,
  MessageCircle,
  MoreVertical,
} from 'lucide-react';
import ReportSheet from '../../reports/ReportSheet';
import { whatsappLink } from '../../reports/api';
import {
  marketApi,
  formatPrice,
  formatRating,
  type VendorProfile as VendorProfileType,
} from '../api';

interface Props {
  vendorId: string;
  isDark: boolean;
  onBack: () => void;
  onOpenListing: (listingId: string) => void;
  onToast?: (message: string) => void;
}

/**
 * A seller's shopfront.
 *
 * The thing a buyer opens when they are deciding whether to send money to a
 * stranger: what else they sell, what people said about them, and how long they
 * have been at it. Reviews are the seller's, not the listing's — that is the
 * whole point of scoring a seller rather than an advert.
 */
export default function VendorProfile({ vendorId, isDark, onBack, onOpenListing, onToast }: Props) {
  const [vendor, setVendor] = useState<VendorProfileType | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setVendor(await marketApi.vendor(vendorId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this seller');
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleFollow = async () => {
    if (!vendor) return;
    const next = !vendor.isFollowing;
    setVendor({ ...vendor, isFollowing: next });
    try {
      next ? await marketApi.followVendor(vendor.id) : await marketApi.unfollowVendor(vendor.id);
    } catch (err) {
      setVendor({ ...vendor, isFollowing: !next });
      onToast?.(err instanceof Error ? err.message : 'Could not update follow');
    }
  };

  const shell = isDark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const panel = isDark ? 'bg-[#1A1C1F] border-[#2A2D31]' : 'bg-white border-[#ECECEC]';

  return (
    <div className={`flex h-full flex-col ${shell}`}>
      <header
        className={`flex items-center gap-3 border-b px-4 py-3 ${
          isDark ? 'border-[#2A2D31]' : 'border-[#ECECEC]'
        }`}
      >
        <button onClick={onBack} aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <p className="flex-1 truncate text-sm font-semibold">Seller</p>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {loading && (
          <p className={`flex items-center gap-2 text-sm ${muted}`}>
            <Loader2 className="h-4 w-4 animate-spin" /> Loading seller…
          </p>
        )}
        {error && (
          <div className={`rounded-2xl border p-4 text-sm text-red-500 ${panel}`}>
            {error}
            <button onClick={() => void load()} className="ml-2 underline">
              Retry
            </button>
          </div>
        )}

        {vendor && (
          <>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F8A5F] text-lg font-bold text-white">
                {vendor.avatarUrl ? (
                  <img src={vendor.avatarUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                ) : (
                  vendor.displayName.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 text-lg font-bold">
                  <span className="truncate">{vendor.displayName}</span>
                  {vendor.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-[#0F8A5F]" />}
                </p>
                <p className={`flex items-center gap-1 text-xs ${muted}`}>
                  <Star className="h-3 w-3" />
                  {formatRating(vendor.ratingAverage)}
                  {vendor.ratingCount > 0 && <span>· {vendor.ratingCount} reviews</span>}
                </p>
                {vendor.town && (
                  <p className={`mt-0.5 flex items-center gap-1 text-xs ${muted}`}>
                    <MapPin className="h-3 w-3" /> {vendor.town}
                  </p>
                )}
              </div>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Seller options"
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
                {menuOpen && (
                  <div
                    className={`absolute right-0 top-7 z-20 w-44 overflow-hidden rounded-xl border shadow-lg ${
                      isDark ? 'border-[#2A2D31] bg-[#1A1C1F]' : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        setReporting(true);
                      }}
                      className="w-full px-4 py-3 text-left text-sm text-red-500"
                    >
                      Report seller
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={() => void toggleFollow()}
                className={`flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold ${
                  vendor.isFollowing
                    ? isDark
                      ? 'bg-[#22262A] text-white'
                      : 'bg-neutral-200 text-neutral-700'
                    : 'bg-[#0F8A5F] text-white'
                }`}
              >
                {vendor.isFollowing ? (
                  <>
                    <UserCheck className="h-3.5 w-3.5" /> Following
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3.5 w-3.5" /> Follow
                  </>
                )}
              </button>
            </div>

            {vendor.about && (
              <p className="text-sm leading-relaxed">{vendor.about}</p>
            )}

            {/* WhatsApp is the primary way a buyer reaches a seller in Nigeria —
                a chat thread we own is a second-best copy of a conversation
                they are already having. The button only exists when the seller
                actually gave a number at registration. */}
            {(() => {
              const link = whatsappLink(
                vendor.whatsappPhone,
                `Hi ${vendor.displayName}, I found your shop on Nearby.`,
              );
              if (!link) return null;
              return (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#0F8A5F] py-3 text-sm font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" /> Message on WhatsApp
                </a>
              );
            })()}

            <section className="space-y-2">
              <h2 className={`text-xs font-semibold uppercase tracking-widest ${muted}`}>
                Listings · {vendor.listings.length}
              </h2>
              {vendor.listings.length === 0 && (
                <p className={`text-xs ${muted}`}>No active listings right now.</p>
              )}
              <div className="grid grid-cols-2 gap-3">
                {vendor.listings.map((listing) => (
                  <button
                    key={listing.id}
                    onClick={() => onOpenListing(listing.id)}
                    className={`overflow-hidden rounded-2xl border text-left ${panel}`}
                  >
                    <div className={`aspect-square ${isDark ? 'bg-[#22262A]' : 'bg-neutral-100'}`}>
                      {listing.coverUrl ? (
                        <img src={listing.coverUrl} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="p-2.5">
                      <p className="text-sm font-bold">{formatPrice(listing.priceKobo)}</p>
                      <p className="line-clamp-2 text-xs">{listing.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className={`text-xs font-semibold uppercase tracking-widest ${muted}`}>
                Reviews
              </h2>
              {vendor.reviews.length === 0 && (
                <p className={`text-xs ${muted}`}>
                  No reviews yet. Nothing is shown here until someone actually reviews them.
                </p>
              )}
              {vendor.reviews.map((review) => (
                <div key={review.id} className={`rounded-2xl border p-3 ${panel}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold">{review.reviewerName}</p>
                    <p className="flex items-center gap-0.5 text-[11px] text-[#0F8A5F]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </p>
                  </div>
                  {review.body && <p className="mt-1 text-sm">{review.body}</p>}
                </div>
              ))}
            </section>
          </>
        )}
      </div>
      {reporting && vendor && (
        <ReportSheet
          isDark={isDark}
          targetType="user"
          targetId={vendor.userId}
          targetLabel={`Seller: ${vendor.displayName}`}
          onClose={() => setReporting(false)}
          onToast={onToast}
        />
      )}
    </div>
  );
}
