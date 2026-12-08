import { useCallback, useEffect, useState } from 'react';
import { Heart, MessageCircle, Loader2, Send, BadgeCheck, Star, Plus } from 'lucide-react';
import { marketApi, formatRating, type VendorPost, type PostComment } from '../api';
import CreatePostSheet from './CreatePostSheet';

interface Props {
  isDark: boolean;
  onOpenVendor: (vendorId: string) => void;
  onToast?: (message: string) => void;
}

/**
 * The seller feed.
 *
 * Two scopes, because they answer different questions: everything sellers have
 * posted nearby, and the people you chose to follow. Comments open inline —
 * the point of this half of the market is that a buyer can ask "does it come in
 * black?" and the next buyer reads the answer.
 */
export default function VendorFeed({ isDark, onOpenVendor, onToast }: Props) {
  const [scope, setScope] = useState<'all' | 'following'>('all');
  const [posts, setPosts] = useState<VendorPost[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await marketApi.posts({ scope, limit: 12 });
      setPosts(page.posts);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the feed');
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadMore = async () => {
    if (!cursor) return;
    try {
      const page = await marketApi.posts({ scope, before: cursor, limit: 12 });
      setPosts((prev) => [...prev, ...page.posts]);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not load more');
    }
  };

  const toggleLike = async (post: VendorPost) => {
    // Optimistic: the heart responds on tap, and reverts if the call fails.
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, liked: !p.liked, likeCount: p.likeCount + (p.liked ? -1 : 1) }
          : p,
      ),
    );
    try {
      await marketApi.likePost(post.id);
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, liked: post.liked, likeCount: post.likeCount }
            : p,
        ),
      );
    }
  };

  const card = isDark ? 'bg-[#1A1C1F] border-[#2A2D31]' : 'bg-white border-[#ECECEC]';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className={`flex rounded-full p-1 ${isDark ? 'bg-[#1A1C1F]' : 'bg-white'}`}>
          {(['all', 'following'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setScope(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                scope === s ? 'bg-[#0F8A5F] text-white' : muted
              }`}
            >
              {s === 'all' ? 'Nearby' : 'Following'}
            </button>
          ))}
        </div>
        <button
          onClick={() => setComposing(true)}
          className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
            isDark ? 'bg-[#22262A] text-white' : 'bg-white text-neutral-700'
          }`}
        >
          <Plus className="h-3.5 w-3.5" /> Post
        </button>
      </div>

      {loading && (
        <p className={`flex items-center gap-2 text-xs ${muted}`}>
          <Loader2 className="h-3 w-3 animate-spin" /> Loading seller posts…
        </p>
      )}
      {error && (
        <div className={`rounded-2xl border p-4 text-xs text-red-500 ${card}`}>
          {error}
          <button onClick={() => void load()} className="ml-2 underline">
            Retry
          </button>
        </div>
      )}
      {!loading && !error && posts.length === 0 && (
        <div className={`rounded-2xl border p-6 text-center ${card}`}>
          <p className="text-sm font-semibold">
            {scope === 'following' ? 'You are not following anyone yet' : 'No seller posts yet'}
          </p>
          <p className={`mt-1 text-xs ${muted}`}>
            {scope === 'following'
              ? 'Follow a seller from their profile and their posts appear here.'
              : 'Sellers post stock, offers and updates here.'}
          </p>
        </div>
      )}

      {posts.map((post) => (
        <article key={post.id} className={`overflow-hidden rounded-2xl border ${card}`}>
          <button
            onClick={() => onOpenVendor(post.vendorId)}
            className="flex w-full items-center gap-2.5 p-3 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F8A5F] text-[11px] font-bold text-white">
              {post.vendorName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-sm font-semibold">
                <span className="truncate">{post.vendorName}</span>
                {post.vendorIsVerified && (
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0F8A5F]" />
                )}
              </p>
              <p className={`flex items-center gap-1 text-[11px] ${muted}`}>
                <Star className="h-3 w-3" /> {formatRating(post.vendorRating)}
                <span>· {timeAgo(post.createdAt)}</span>
              </p>
            </div>
          </button>

          {post.caption && (
            <p className="whitespace-pre-wrap px-3 pb-3 text-sm leading-relaxed">
              {post.caption}
            </p>
          )}

          {post.mediaUrl && (
            <img src={post.mediaUrl} alt="" className="max-h-[420px] w-full object-cover" />
          )}

          <div className={`flex items-center gap-4 border-t px-3 py-2 ${isDark ? 'border-[#2A2D31]' : 'border-[#F2F2F2]'}`}>
            <button
              onClick={() => void toggleLike(post)}
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                post.liked ? 'text-[#0F8A5F]' : muted
              }`}
            >
              <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
              {post.likeCount}
            </button>
            <button
              onClick={() => setOpenComments((id) => (id === post.id ? null : post.id))}
              className={`flex items-center gap-1.5 text-xs font-semibold ${muted}`}
            >
              <MessageCircle className="h-4 w-4" />
              {post.commentCount}
            </button>
          </div>

          {openComments === post.id && (
            <PostComments postId={post.id} isDark={isDark} onToast={onToast} />
          )}
        </article>
      ))}

      {hasMore && (
        <button
          onClick={() => void loadMore()}
          className={`w-full rounded-xl border py-3 text-xs font-semibold ${card} ${muted}`}
        >
          Load more posts
        </button>
      )}

      {composing && (
        <CreatePostSheet
          isDark={isDark}
          onClose={() => setComposing(false)}
          onCreated={() => {
            setComposing(false);
            onToast?.('Posted');
            void load();
          }}
        />
      )}
    </div>
  );
}

function PostComments({
  postId,
  isDark,
  onToast,
}: {
  postId: string;
  isDark: boolean;
  onToast?: (m: string) => void;
}) {
  const [comments, setComments] = useState<PostComment[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';

  useEffect(() => {
    marketApi
      .postComments(postId)
      .then((rows) => setComments([...rows].reverse()))
      .catch(() => onToast?.('Could not load comments'))
      .finally(() => setLoading(false));
  }, [postId, onToast]);

  const send = async () => {
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    try {
      const created = await marketApi.addPostComment(postId, body);
      setComments((prev) => [...prev, created]);
    } catch {
      setDraft(body);
      onToast?.('Comment did not post');
    }
  };

  return (
    <div className={`space-y-2 border-t px-3 py-3 ${isDark ? 'border-[#2A2D31]' : 'border-[#F2F2F2]'}`}>
      {loading && <p className={`text-[11px] ${muted}`}>Loading comments…</p>}
      {comments.map((c) => (
        <div key={c.id} className="text-xs">
          <span className="font-semibold">{c.authorName}</span>{' '}
          <span className={muted}>{c.body}</span>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void send()}
          placeholder="Add a comment"
          className={`flex-1 rounded-full px-3 py-2 text-xs outline-none ${
            isDark
              ? 'bg-[#22262A] text-white placeholder:text-neutral-500'
              : 'bg-neutral-100 text-neutral-900 placeholder:text-neutral-400'
          }`}
        />
        <button onClick={() => void send()} aria-label="Send comment" className="text-[#0F8A5F]">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
