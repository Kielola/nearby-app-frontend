import { apiRequest } from '../../lib/api/httpClient';

/** Marketplace API. Same rule as everything else: one client, one auth path. */

export interface ListingCard {
  id: string;
  title: string;
  description: string | null;
  priceKobo: number | null;
  isNegotiable: boolean;
  category: string | null;
  condition: 'new' | 'used';
  town: string | null;
  status: 'active' | 'sold' | 'hidden';
  commentCount: number;
  saveCount: number;
  createdAt: string;
  /** Null when either side has no coordinates. Never invented. */
  distanceKm: number | null;
  coverUrl: string | null;
  vendorId: string;
  vendorName: string;
  vendorAvatarUrl: string | null;
  vendorIsVerified: boolean;
  /** Null until the seller has at least one review. */
  vendorRating: number | null;
}

export interface ListingDetail extends ListingCard {
  latitude: number | null;
  longitude: number | null;
  viewCount: number;
  vendorUserId: string;
  vendorAbout: string | null;
  vendorTown: string | null;
  vendorRatingCount: number;
  /** Digits with country code. Null when the seller gave no WhatsApp number. */
  vendorWhatsappPhone: string | null;
  photos: { id: string; url: string }[];
  isSaved: boolean;
}

export interface ListingPage {
  listings: ListingCard[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ListingComment {
  id: string;
  body: string;
  createdAt: string;
  userId: string;
  authorName: string;
  authorAvatarUrl: string | null;
}

export interface VendorReview {
  id: string;
  rating: number;
  body: string | null;
  createdAt: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatarUrl: string | null;
}

export interface VendorProfile {
  id: string;
  /** The account behind the shop. Reports target a person, not a shop row. */
  userId: string;
  displayName: string;
  about: string | null;
  avatarUrl: string | null;
  town: string | null;
  isVerified: boolean;
  ratingAverage: number | null;
  ratingCount: number;
  listings: ListingCard[];
  reviews: VendorReview[];
  isFollowing: boolean;
  /** Digits with country code, or null when the seller gave no number. */
  whatsappPhone: string | null;
}

export interface VendorPost {
  id: string;
  caption: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  listingId: string | null;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  liked: boolean;
  vendorId: string;
  vendorName: string;
  vendorAvatarUrl: string | null;
  vendorIsVerified: boolean;
  vendorRating: number | null;
}

export interface PostComment {
  id: string;
  body: string;
  createdAt: string;
  userId: string;
  authorName: string;
  authorAvatarUrl: string | null;
}

export const marketApi = {
  listings: (params: {
    query?: string;
    category?: string;
    town?: string;
    lat?: number;
    lng?: number;
    maxKm?: number;
    limit?: number;
    before?: string;
    /** Only the caller's own listings, including sold and hidden ones. */
    mine?: boolean;
  } = {}) =>
    apiRequest<ListingPage>('/market/listings', {
      // The backend reads `mine` as a string flag, so `false` must not be sent
      // at all — an empty value would still be a truthy query param.
      query: {
        ...params,
        mine: params.mine ? '1' : undefined,
      } as Record<string, string | number | undefined>,
    }),

  listing: (id: string) => apiRequest<ListingDetail>(`/market/listings/${id}`),

  /** Saved items still on the market. Sold or withdrawn ones are filtered out. */
  savedListings: () => apiRequest<ListingPage>('/market/saved'),

  createListing: (payload: {
    title: string;
    description?: string;
    priceKobo?: number | null;
    isNegotiable?: boolean;
    category?: string;
    condition?: 'new' | 'used';
    town?: string;
    latitude?: number;
    longitude?: number;
    photos?: string[];
  }) => apiRequest<ListingDetail>('/market/listings', { method: 'POST', body: payload }),

  updateListing: (id: string, payload: Record<string, unknown>) =>
    apiRequest<ListingDetail>(`/market/listings/${id}`, { method: 'PATCH', body: payload }),

  removeListing: (id: string) =>
    apiRequest<{ hidden: boolean }>(`/market/listings/${id}`, { method: 'DELETE' }),

  toggleSave: (id: string) =>
    apiRequest<{ saved: boolean }>(`/market/listings/${id}/save`, { method: 'POST' }),

  contactSeller: (id: string) =>
    apiRequest<{ conversationId: string | null; isSelf: boolean }>(
      `/market/listings/${id}/contact`,
      { method: 'POST' },
    ),

  comments: (id: string, opts: { before?: string; limit?: number } = {}) =>
    apiRequest<{ comments: ListingComment[]; hasMore: boolean; nextCursor: string | null }>(
      `/market/listings/${id}/comments`,
      { query: opts },
    ),

  addComment: (id: string, body: string) =>
    apiRequest<ListingComment>(`/market/listings/${id}/comments`, {
      method: 'POST',
      body: { body },
    }),

  myVendor: () => apiRequest<{ id: string } | null>('/market/vendors/me'),

  createVendor: (payload: {
    displayName: string;
    /** Normalised server-side. Powers the "Message on WhatsApp" button. */
    whatsappPhone?: string;
    about?: string;
    avatarUrl?: string;
    town?: string;
    latitude?: number;
    longitude?: number;
  }) => apiRequest<{ id: string }>('/market/vendors/me', { method: 'POST', body: payload }),

  vendor: (id: string) => apiRequest<VendorProfile>(`/market/vendors/${id}`),

  reviewVendor: (id: string, payload: { rating: number; body?: string; listingId?: string }) =>
    apiRequest<{ ratingCount: number; ratingAverage: number | null }>(
      `/market/vendors/${id}/reviews`,
      { method: 'POST', body: payload },
    ),

  followVendor: (id: string) =>
    apiRequest<{ following: boolean }>(`/market/vendors/${id}/follow`, { method: 'POST' }),

  unfollowVendor: (id: string) =>
    apiRequest<{ following: boolean }>(`/market/vendors/${id}/follow`, { method: 'DELETE' }),

  posts: (params: { scope?: 'all' | 'following' | 'vendor'; vendorId?: string; before?: string; limit?: number } = {}) =>
    apiRequest<{ posts: VendorPost[]; hasMore: boolean; nextCursor: string | null }>(
      '/market/posts',
      { query: params },
    ),

  createPost: (payload: {
    caption?: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    listingId?: string;
  }) => apiRequest<VendorPost>('/market/posts', { method: 'POST', body: payload }),

  deletePost: (postId: string) =>
    apiRequest<{ deleted: boolean }>(`/market/posts/${postId}`, { method: 'DELETE' }),

  likePost: (postId: string) =>
    apiRequest<{ liked: boolean }>(`/market/posts/${postId}/like`, { method: 'POST' }),

  postComments: (postId: string, opts: { limit?: number; offset?: number } = {}) =>
    apiRequest<PostComment[]>(`/market/posts/${postId}/comments`, { query: opts }),

  addPostComment: (postId: string, body: string) =>
    apiRequest<PostComment>(`/market/posts/${postId}/comments`, {
      method: 'POST',
      body: { body },
    }),
};

/** ₦ formatting. Kobo in, naira out — the only place that divides by 100. */
export function formatPrice(priceKobo: number | null): string {
  if (priceKobo === null || priceKobo === undefined) return 'Ask for price';
  const naira = priceKobo / 100;
  return `₦${naira.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

/** Distance, or nothing at all when we do not actually know it. */
export function formatDistance(km: number | null | undefined): string | null {
  if (km === null || km === undefined || !Number.isFinite(km)) return null;
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)}km`;
}

/** 4.6 → "4.6"; no rating → "New seller", never "0.0". */
export function formatRating(average: number | null | undefined): string {
  if (average === null || average === undefined) return 'New seller';
  return average.toFixed(1);
}
