import { useCallback, useEffect, useState } from 'react';
import { Search, MapPin, Plus, Loader2, Star, X, Camera, Bookmark } from 'lucide-react';
import { marketApi, formatPrice, formatDistance, type ListingCard } from '../api';
import CreateListingSheet from './CreateListingSheet';
import VendorFeed from './VendorFeed';
import MyListings from './MyListings';
import SavedListingsSheet from './SavedListingsSheet';

interface Props {
  isDark: boolean;
  coords?: { lat: number; lng: number } | null;
  town?: string;
  onOpenListing: (listing: ListingCard) => void;
  onOpenVendor: (vendorId: string) => void;
  onToast?: (message: string) => void;
}

const CATEGORIES = ['All', 'Phones', 'Fashion', 'Home', 'Vehicles', 'Food', 'Services'];

/**
 * The marketplace tab.
 *
 * Three modes: the Jiji-style grid of things for sale, the seller feed (posts
 * buyers can like and comment on), and the seller's own shelf, where a listing
 * can be repriced, marked sold or withdrawn. Same tab because they are the same
 * market; a buyer looking for a phone and a seller managing one should not have
 * to learn two places.
 */
export default function MarketTab({
  isDark,
  coords,
  town,
  onOpenListing,
  onOpenVendor,
  onToast,
}: Props) {
  const [mode, setMode] = useState<'listings' | 'posts' | 'mine'>('listings');
  // Bumped after publishing so the seller's shelf reloads if it is next opened.
  const [mineKey, setMineKey] = useState(0);
  const [listings, setListings] = useState<ListingCard[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const load = useCallback(
    async (opts: { append?: boolean } = {}) => {
      const append = opts.append ?? false;
      append ? setLoadingMore(true) : setLoading(true);
      setError(null);
      try {
        const page = await marketApi.listings({
          query: query.trim() || undefined,
          category: category === 'All' ? undefined : category,
          town: town || undefined,
          // Real coordinates or none: without them the server returns a null
          // distance and the cards say nothing at all.
          lat: coords?.lat,
          lng: coords?.lng,
          before: append ? cursor ?? undefined : undefined,
          limit: 20,
        });
        setListings((prev) => (append ? [...prev, ...page.listings] : page.listings));
        setCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load the market');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [category, coords?.lat, coords?.lng, cursor, query, town],
  );

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, town]);

  const card = isDark ? 'bg-[#1A1C1F] border-[#2A2D31]' : 'bg-white border-[#ECECEC]';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div className={`px-4 pt-5 pb-24 space-y-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
      <header className="flex items-start justify-between px-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Market</h1>
          <p className={`mt-1 text-sm ${muted}`}>
            {town ? `Buying and selling in ${town}` : 'Buy and sell nearby'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSavedOpen(true)}
            aria-label="Saved listings"
            className={`flex h-9 w-9 items-center justify-center rounded-full border ${
              isDark ? 'border-[#2A2D31]' : 'border-neutral-200'
            }`}
          >
            <Bookmark className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 rounded-full bg-[#0F8A5F] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Sell
          </button>
        </div>
      </header>

      <div className={`flex rounded-full p-1 ${isDark ? 'bg-[#1A1C1F]' : 'bg-white'}`}>
        {(['listings', 'posts', 'mine'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold ${
              mode === m ? 'bg-[#0F8A5F] text-white' : muted
            }`}
          >
            {m === 'listings' ? 'Items' : m === 'posts' ? 'Posts' : 'Mine'}
          </button>
        ))}
      </div>

      {mode === 'posts' ? (
        <VendorFeed isDark={isDark} onOpenVendor={onOpenVendor} onToast={onToast} />
      ) : mode === 'mine' ? (
        <MyListings
          isDark={isDark}
          onOpenListing={onOpenListing}
          onToast={onToast}
          refreshKey={mineKey}
        />
      ) : (
        <>
          <div className={`flex items-center gap-2 rounded-2xl border px-4 py-3 ${card}`}>
            <Search className={`h-4 w-4 ${muted}`} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void load()}
              placeholder="Search phones, shoes, furniture…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-500"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  void load();
                }}
                aria-label="Clear"
              >
                <X className={`h-4 w-4 ${muted}`} />
              </button>
            )}
          </div>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  category === c
                    ? 'bg-[#0F8A5F] text-white'
                    : isDark
                      ? 'bg-[#1A1C1F] text-neutral-300'
                      : 'bg-white text-neutral-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading && (
            <div className={`flex items-center gap-2 px-1 text-sm ${muted}`}>
              <Loader2 className="h-4 w-4 animate-spin" /> Loading listings…
            </div>
          )}

          {error && (
            <div className={`rounded-2xl border p-4 text-sm text-red-500 ${card}`}>
              {error}
              <button onClick={() => void load()} className="ml-2 underline">
                Retry
              </button>
            </div>
          )}

          {!loading && !error && listings.length === 0 && (
            <div className={`rounded-2xl border p-8 text-center ${card}`}>
              <p className="text-sm font-semibold">Nothing listed here yet</p>
              <p className={`mt-1 text-xs ${muted}`}>
                Be the first to sell something in {town ?? 'your area'}.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {listings.map((listing) => {
              const distance = formatDistance(listing.distanceKm);
              return (
                <button
                  key={listing.id}
                  onClick={() => onOpenListing(listing)}
                  className={`flex flex-col overflow-hidden rounded-2xl border text-left ${card}`}
                >
                  <div
                    className={`relative aspect-square ${isDark ? 'bg-[#22262A]' : 'bg-neutral-100'}`}
                  >
                    {listing.coverUrl ? (
                      <img src={listing.coverUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className={`flex h-full w-full items-center justify-center ${muted}`}>
                        <Camera className="h-6 w-6" />
                      </div>
                    )}
                    {listing.condition === 'new' && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#0F8A5F] px-2 py-0.5 text-[10px] font-semibold text-white">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-2.5">
                    <p className="text-sm font-bold">{formatPrice(listing.priceKobo)}</p>
                    <p className="line-clamp-2 text-xs leading-snug">{listing.title}</p>
                    <div
                      className={`flex items-center gap-1 whitespace-nowrap text-[11px] ${muted}`}
                    >
                      {distance && (
                        <>
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>{distance}</span>
                          <span>·</span>
                        </>
                      )}
                      <span className="truncate">{listing.vendorName}</span>
                    </div>
                    {listing.vendorRating !== null && (
                      <div className="flex items-center gap-1 text-[11px] text-[#0F8A5F]">
                        <Star className="h-3 w-3 fill-current" />
                        {listing.vendorRating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {hasMore && (
            <button
              onClick={() => void load({ append: true })}
              disabled={loadingMore}
              className={`w-full rounded-xl border py-3 text-xs font-semibold ${card} ${muted}`}
            >
              {loadingMore ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}

      {savedOpen && (
        <SavedListingsSheet
          isDark={isDark}
          onClose={() => setSavedOpen(false)}
          onOpenListing={onOpenListing}
          onToast={onToast}
        />
      )}

      {creating && (
        <CreateListingSheet
          isDark={isDark}
          town={town}
          coords={coords}
          onClose={() => setCreating(false)}
          onCreated={(listing) => {
            setCreating(false);
            onToast?.('Listing published');
            void load();
            setMineKey((k) => k + 1);
            onOpenListing(listing);
          }}
        />
      )}
    </div>
  );
}
