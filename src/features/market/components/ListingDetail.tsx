import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Star,
  MessageCircle,
  MoreVertical,
  Flag,
  Bookmark,
  Send,
  Loader2,
  BadgeCheck,
} from 'lucide-react';
import ReportSheet from '../../reports/ReportSheet';
import { whatsappLink } from '../../reports/api';
import {
  marketApi,
  formatPrice,
  formatDistance,
  formatRating,
  type ListingCard,
  type ListingDetail as ListingDetailType,
  type ListingComment,
} from '../api';

interface Props {
  listing: ListingCard;
  isDark: boolean;
  onBack: () => void;
  onOpenVendor: (vendorId: string) => void;
  onOpenChat?: (conversationId: string) => void;
  onToast?: (message: string) => void;
}

/**
 * One listing.
 *
 * Photos, price, distance, the seller, the comment thread and a chat button.
 * The comment thread is the part Jiji does not have: it lets a buyer ask a
 * public question that the next ten buyers get the answer to.
 */
export default function ListingDetail({
  listing,
  isDark,
  onBack,
  onOpenVendor,
  onOpenChat,
  onToast,
}: Props) {
  const [detail, setDetail] = useState<ListingDetailType | null>(null);
  const [comments, setComments] = useState<ListingComment[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [reporting, setReporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [full, thread] = await Promise.all([
        marketApi.listing(listing.id),
        marketApi.comments(listing.id, { limit: 20 }),
      ]);
      setDetail(full);
      setComments([...thread.comments].reverse());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this listing');
    } finally {
      setLoading(false);
    }
  }, [listing.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const sendComment = async () => {
    const body = draft.trim();
    if (!body || posting) return;
    setPosting(true);
    try {
      const created = await marketApi.addComment(listing.id, body);
      setComments((prev) => [...prev, created]);
      setDraft('');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Comment did not post');
    } finally {
      setPosting(false);
    }
  };

  const messageSeller = async () => {
    try {
      const result = await marketApi.contactSeller(listing.id);
      if (result.isSelf) {
        onToast?.('This is your own listing');
        return;
      }
      if (result.conversationId && onOpenChat) {
        onOpenChat(result.conversationId);
      } else {
        onToast?.('Conversation started — find it in Chat');
      }
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not open a chat');
    }
  };

  const toggleSave = async () => {
    try {
      const { saved } = await marketApi.toggleSave(listing.id);
      setDetail((prev) => (prev ? { ...prev, isSaved: saved } : prev));
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not save');
    }
  };

  const shell = isDark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const panel = isDark ? 'bg-[#1A1C1F] border-[#2A2D31]' : 'bg-white border-[#ECECEC]';

  const photos = detail?.photos ?? [];
  const distance = formatDistance(listing.distanceKm);

  return (
    <div className={`flex h-full flex-col ${shell}`}>
      <header
        className={`flex items-center gap-3 border-b px-4 py-3 ${
          isDark ? 'border-[#2A2D31]' : 'border-[#ECECEC]'
        }`}
      >
        <button onClick={onBack} aria-label="Back to market">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <p className="flex-1 truncate text-sm font-semibold">{listing.title}</p>
        <button onClick={() => setReporting(true)} aria-label="Report listing">
          <Flag className="h-5 w-5" />
        </button>
        <button onClick={() => void toggleSave()} aria-label="Save listing">
          <Bookmark
            className={`h-5 w-5 ${detail?.isSaved ? 'fill-current text-[#0F8A5F]' : ''}`}
          />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto pb-28">
        <div className={`relative aspect-square ${isDark ? 'bg-[#22262A]' : 'bg-neutral-100'}`}>
          {photos.length > 0 ? (
            <img
              src={photos[Math.min(activePhoto, photos.length - 1)]?.url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className={`flex h-full items-center justify-center text-sm ${muted}`}>
              No photo
            </div>
          )}
          {photos.length > 1 && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setActivePhoto(i)}
                  aria-label={`Photo ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activePhoto ? 'w-5 bg-white' : 'w-1.5 bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 p-4">
          <div>
            <p className="text-2xl font-bold">{formatPrice(listing.priceKobo)}</p>
            <p className="mt-1 text-sm">{listing.title}</p>
            <div className={`mt-1 flex items-center gap-2 text-xs ${muted}`}>
              {distance && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {distance} away
                </span>
              )}
              {listing.town && <span>· {listing.town}</span>}
              <span>· {listing.condition}</span>
              {listing.isNegotiable && <span>· negotiable</span>}
            </div>
          </div>

          {/* Seller */}
          <button
            onClick={() => onOpenVendor(listing.vendorId)}
            className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${panel}`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F8A5F] text-xs font-bold text-white">
              {listing.vendorName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-sm font-semibold">
                <span className="truncate">{listing.vendorName}</span>
                {listing.vendorIsVerified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 text-[#0F8A5F]" />
                )}
              </p>
              <p className={`flex items-center gap-1 text-xs ${muted}`}>
                <Star className="h-3 w-3" />
                {formatRating(detail?.vendorRating ?? listing.vendorRating)}
                {detail && detail.vendorRatingCount > 0 && (
                  <span>· {detail.vendorRatingCount} reviews</span>
                )}
              </p>
            </div>
          </button>

          {listing.description && (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {listing.description}
            </p>
          )}

          {/* Comments */}
          <section className="space-y-2">
            <h2 className={`text-xs font-semibold uppercase tracking-widest ${muted}`}>
              Questions & comments · {comments.length}
            </h2>
            {loading && (
              <p className={`flex items-center gap-2 text-xs ${muted}`}>
                <Loader2 className="h-3 w-3 animate-spin" /> Loading…
              </p>
            )}
            {error && <p className="text-xs text-red-500">{error}</p>}
            {comments.map((comment) => (
              <div key={comment.id} className={`rounded-2xl border p-3 ${panel}`}>
                <p className="text-xs font-semibold">{comment.authorName}</p>
                <p className="mt-0.5 text-sm">{comment.body}</p>
                <p className={`mt-1 text-[10px] ${muted}`}>
                  {new Date(comment.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            ))}
            {!loading && comments.length === 0 && (
              <p className={`text-xs ${muted}`}>
                No questions yet. Ask something the next buyer will want to know.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Composer + contact */}
      <div
        className={`flex items-center gap-2 border-t px-3 py-2 ${
          isDark ? 'border-[#2A2D31]' : 'border-[#ECECEC]'
        }`}
      >
        <div className="relative flex-1">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void sendComment()}
            placeholder="Ask the seller a question"
            className={`w-full rounded-full px-4 py-2.5 pr-10 text-sm outline-none ${
              isDark
                ? 'bg-[#22262A] text-white placeholder:text-neutral-500'
                : 'bg-white text-neutral-900 placeholder:text-neutral-400'
            }`}
          />
          <button
            onClick={() => void sendComment()}
            disabled={!draft.trim() || posting}
            aria-label="Post comment"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#0F8A5F] disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        {(() => {
          const link = whatsappLink(
            detail?.vendorWhatsappPhone,
            `Hi ${listing.vendorName}, I saw "${listing.title}" on Nearby. Is it still available?`,
          );
          return link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-[#0F8A5F] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          ) : (
            <button
              onClick={() => void messageSeller()}
              className="flex items-center gap-1.5 rounded-full bg-[#0F8A5F] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" /> Chat
            </button>
          );
        })()}
      </div>

      {reporting && (
        <ReportSheet
          isDark={isDark}
          targetType="listing"
          targetId={listing.id}
          targetLabel={listing.title}
          onClose={() => setReporting(false)}
          onToast={onToast}
        />
      )}
    </div>
  );
}
