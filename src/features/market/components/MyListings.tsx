import { useCallback, useEffect, useState } from 'react';
import {
  Loader2,
  Pencil,
  CheckCircle2,
  RotateCcw,
  Trash2,
  PackageOpen,
  Camera,
} from 'lucide-react';
import { marketApi, formatPrice, type ListingCard } from '../api';

interface Props {
  isDark: boolean;
  onOpenListing: (listing: ListingCard) => void;
  onToast?: (message: string) => void;
  /** Bumped by the parent after a new listing is published, to force a reload. */
  refreshKey?: number;
}

/**
 * The seller's own shelf.
 *
 * The public grid only shows what is still for sale; this screen is the one
 * place a seller can see a listing that is sold or hidden, change its price,
 * mark it sold, or take it down. Without it a sold item either sits in the
 * market forever or the seller has no way to withdraw it at all.
 */
export default function MyListings({ isDark, onOpenListing, onToast, refreshKey = 0 }: Props) {
  const [listings, setListings] = useState<ListingCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ListingCard | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<ListingCard | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await marketApi.listings({ mine: true, limit: 50 });
      setListings(page.listings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your listings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const patch = async (listing: ListingCard, payload: Record<string, unknown>, done: string) => {
    setBusyId(listing.id);
    try {
      await marketApi.updateListing(listing.id, payload);
      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, ...(payload as Partial<ListingCard>) } : l)),
      );
      onToast?.(done);
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'That change did not save');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (listing: ListingCard) => {
    setConfirmRemove(null);
    setBusyId(listing.id);
    try {
      await marketApi.removeListing(listing.id);
      setListings((prev) => prev.filter((l) => l.id !== listing.id));
      onToast?.('Listing removed');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not remove the listing');
    } finally {
      setBusyId(null);
    }
  };

  const card = isDark ? 'bg-[#1A1C1F] border-[#2A2D31]' : 'bg-white border-[#ECECEC]';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const field = isDark
    ? 'bg-[#22262A] border-[#2A2D31] text-white placeholder:text-neutral-500'
    : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder:text-neutral-400';

  if (loading) {
    return (
      <div className={`flex items-center gap-2 px-1 text-sm ${muted}`}>
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your listings…
      </div>
    );
  }

  if (error) {
    return (
      <div className={`rounded-2xl border p-4 text-sm text-red-500 ${card}`}>
        {error}
        <button onClick={() => void load()} className="ml-2 underline">
          Retry
        </button>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className={`rounded-2xl border p-8 text-center ${card}`}>
        <PackageOpen className={`mx-auto mb-2 h-6 w-6 ${muted}`} />
        <p className="text-sm font-semibold">You have not listed anything yet</p>
        <p className={`mt-1 text-xs ${muted}`}>
          Tap Sell to add your first item. It shows up here so you can change the price or mark it
          sold later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => (
        <div key={listing.id} className={`rounded-2xl border p-3 ${card}`}>
          <div className="flex gap-3">
            <button
              onClick={() => onOpenListing(listing)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl ${
                isDark ? 'bg-[#22262A]' : 'bg-neutral-100'
              }`}
              aria-label={`Open ${listing.title}`}
            >
              {listing.coverUrl ? (
                <img src={listing.coverUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className={`flex h-full w-full items-center justify-center ${muted}`}>
                  <Camera className="h-5 w-5" />
                </span>
              )}
            </button>

            <div className="min-w-0 flex-1">
              <button onClick={() => onOpenListing(listing)} className="block w-full text-left">
                <p className="truncate text-sm font-semibold">{listing.title}</p>
                <p className="mt-0.5 text-sm font-bold text-[#0F8A5F]">
                  {formatPrice(listing.priceKobo)}
                </p>
              </button>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <StatusChip status={listing.status} isDark={isDark} />
                <span className={`text-[11px] ${muted}`}>
                  {listing.commentCount} {listing.commentCount === 1 ? 'comment' : 'comments'} ·{' '}
                  {listing.saveCount} saved
                </span>
              </div>
            </div>
          </div>

          {editing?.id === listing.id ? (
            <EditForm
              listing={listing}
              isDark={isDark}
              field={field}
              busy={busyId === listing.id}
              onCancel={() => setEditing(null)}
              onSave={async (payload) => {
                await patch(listing, payload, 'Listing updated');
                setEditing(null);
              }}
            />
          ) : confirmRemove?.id === listing.id ? (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-3 py-2">
              <p className="flex-1 text-xs text-red-500">Remove this listing for good?</p>
              <button
                onClick={() => void remove(listing)}
                className="rounded-full bg-red-500 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Remove
              </button>
              <button onClick={() => setConfirmRemove(null)} className={`text-xs ${muted}`}>
                Keep
              </button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                onClick={() => setEditing(listing)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  isDark ? 'border-[#2A2D31]' : 'border-neutral-200'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>

              {listing.status === 'sold' ? (
                <button
                  onClick={() => void patch(listing, { status: 'active' }, 'Back on the market')}
                  disabled={busyId === listing.id}
                  className="flex items-center gap-1.5 rounded-full border border-[#0F8A5F] px-3 py-1.5 text-xs font-semibold text-[#0F8A5F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Relist
                </button>
              ) : (
                <button
                  onClick={() => void patch(listing, { status: 'sold' }, 'Marked as sold')}
                  disabled={busyId === listing.id}
                  className="flex items-center gap-1.5 rounded-full border border-[#0F8A5F] px-3 py-1.5 text-xs font-semibold text-[#0F8A5F]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark sold
                </button>
              )}

              <button
                onClick={() => setConfirmRemove(listing)}
                className="ml-auto flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-semibold text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function StatusChip({ status, isDark }: { status: ListingCard['status']; isDark: boolean }) {
  if (status === 'active') return null;
  const label = status === 'sold' ? 'Sold' : 'Hidden';
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        status === 'sold'
          ? 'bg-[#0F8A5F]/15 text-[#0F8A5F]'
          : isDark
            ? 'bg-[#2A2D31] text-neutral-300'
            : 'bg-neutral-200 text-neutral-600'
      }`}
    >
      {label}
    </span>
  );
}

function EditForm({
  listing,
  isDark,
  field,
  busy,
  onCancel,
  onSave,
}: {
  listing: ListingCard;
  isDark: boolean;
  field: string;
  busy: boolean;
  onCancel: () => void;
  onSave: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const [title, setTitle] = useState(listing.title);
  const [price, setPrice] = useState(
    listing.priceKobo === null ? '' : String(Math.round(listing.priceKobo / 100)),
  );
  const [negotiable, setNegotiable] = useState(listing.isNegotiable);

  return (
    <div className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: isDark ? '#2A2D31' : '#ECECEC' }}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${field}`}
      />
      <div className="flex gap-2">
        <div
          className={`flex min-w-0 flex-1 items-center rounded-xl border px-3 ${field}`}
        >
          <span className="mr-1 text-sm opacity-60">₦</span>
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="numeric"
            placeholder="Price"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
          />
        </div>
        <button
          onClick={() => setNegotiable((v) => !v)}
          className={`whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold ${
            negotiable ? 'border-[#0F8A5F] text-[#0F8A5F]' : field
          }`}
        >
          {negotiable ? 'Negotiable' : 'Fixed price'}
        </button>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            const digits = Number(price.replace(/[^0-9]/g, ''));
            void onSave({
              title: title.trim(),
              // Blank means "ask for price", never ₦0.
              priceKobo: price.trim() ? Math.round(digits * 100) : null,
              isNegotiable: negotiable,
            });
          }}
          disabled={busy || title.trim().length < 3}
          className="flex items-center gap-1.5 rounded-full bg-[#0F8A5F] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save
        </button>
        <button onClick={onCancel} className="px-2 py-2 text-xs font-semibold text-neutral-500">
          Cancel
        </button>
      </div>
    </div>
  );
}
