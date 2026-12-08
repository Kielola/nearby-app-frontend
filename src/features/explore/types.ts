/** Shared types for the Explore feature (moved out of the 2,500-line component). */

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorEmoji: string;
  authorColor: string;
  type: 'post' | 'event' | 'community_update';
  content: string;
  mediaUrl?: string;
  likes: string[]; // User IDs
  saves: string[]; // User IDs
  comments: Array<{
    id: string;
    authorName: string;
    authorEmoji: string;
    text: string;
    timestamp: string;
  }>;
  distanceMeters: number;
  streetName: string;
  timestamp: string;
  communityId?: string;
}

export interface Community {
  id: string;
  name: string;
  category: 'campus' | 'neighborhood' | 'estate' | 'professional' | 'professional' | 'general';
  description: string;
  memberCount: number;
  locationName: string;
  image: string;
  moderator: string;
  isCustom?: boolean;
}

export interface CrossedPath {
  id: string;
  neighborId: string;
  neighborName: string;
  neighborEmoji: string;
  neighborColor: string;
  locationName: string;
  timestamp: string;
}
