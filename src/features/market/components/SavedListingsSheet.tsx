import { useEffect, useState } from 'react';
import { Bookmark, Camera, Loader2, MapPin, X } from 'lucide-react';
import { marketApi, formatPrice, formatDistance, type ListingCard } from '../api';

interface Props {
  isDark: boolean;
  onClose: () => void;
  onOpenListing: (listing: ListingCard) => void;
  onToast?: (message: string) => void;
}

/**
 * Saved listings.
 *
 * The bookmark on a listing only ever meant something if there is a place to
 * find what you bookmarked. Saved items that the seller has since sold or
 * removed do not appear — the server filters them out, so this list never
 * offers something that is no longer for sale.
 */
export default function SavedListingsSheet({ isDark, onClose, onOpenListing, onToast }: Props) {
  const [listings, setListings] = useState<ListingCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const page = await marketApi.savedListings();
        if (!cancelled) setListings(page.listings);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load saved items');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const unsave = async (listing: ListingCard) => {
    setRemoving(listing.id);
    try {
      await marketApi.toggleSave(listing.id);
      setListings((prev) => prev.filter((l) => l.id !== listing.id));
      onToast?.('Removed from saved');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not update saved items');
    } finally {
      setRemoving(null);
    }
  };

  const sheet = isDark ? 'bg-[#1A1C1F] text-white' : 'bg-white text-neutral-900';
  const card = isDark ? 'bg-[#22262A]' : 'bg-neutral-50';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        className={`max-h-[80vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-4 ${sheet}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[#0F8A5F]" />
            <h2 className="text-base font-bold">Saved</h2>
          </div>
          <button onClick={onClose} aria-label="Close">
            <X className={`h-5 w-5 ${muted}`} />
          </button>
        </div>

        {loading && (
          <div className={`flex items-center gap-2 py-6 text-sm ${muted}`}>
            <Loader2 className="h-4 w-4 animate-spin" /> Loading saved items…
          </div>
        )}

        {error && <p className="py-6 text-center text-sm text-red-500">{error}</p>}

        {!loading && !error && listings.length === 0 && (
          <div className="py-10 text-center">
            <Bookmark className={`mx-auto mb-2 h-6 w-6 ${muted}`} />
            <p className="text-sm font-semibold">Nothing saved yet</p>
            <p className={`mt-1 text-xs ${muted}`}>
              Tap the bookmark on any listing to keep it here for later.
            </p>
          </div>
        )}

        <div className="space-y-2">
          {listings.map((listing) => {
            const distance = formatDistance(listing.distanceKm);
            return (
              <div key={listing.id} className={`flex items-center gap-3 rounded-2xl p-2 ${card}`}>
                <button
                  onClick={() => {
                    onClose();
                    onOpenListing(listing);
                  }}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl ${
                    isDark ? 'bg-[#1A1C1F]' : 'bg-white'
                  }`}
                  aria-label={`Open ${listing.title}`}
                >
                  {listing.coverUrl ? (
                    <img src={listing.coverUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className={`flex h-full w-full items-center justify-center ${muted}`}>
                      <Camera className="h-4 w-4" />
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenListing(listing);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-semibold">{listing.title}</p>
                  <p className="text-sm font-bold text-[#0F8A5F]">{formatPrice(listing.priceKobo)}</p>
                  <div className={`flex items-center gap-1 text-[11px] ${muted}`}>
                    {distance && (
                      <>
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>{distance}</span>
                        <span>·</span>
                      </>
                    )}
                    <span className="truncate">{listing.vendorName}</span>
                  </div>
                </button>

                <button
                  onClick={() => void unsave(listing)}
                  disabled={removing === listing.id}
                  aria-label={`Remove ${listing.title} from saved`}
                  className={`px-2 ${muted}`}
                >
                  {removing === listing.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
