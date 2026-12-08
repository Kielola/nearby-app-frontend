import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X, Camera, Loader2 } from 'lucide-react';
import { uploadToStorage } from '../../../firebase';
import { marketApi } from '../api';

interface Props {
  isDark: boolean;
  onClose: () => void;
  onCreated: () => void;
}

/**
 * A seller post: a caption, a photo, or both.
 *
 * Same Cloudinary path as the profile picture and listing photos — one upload
 * mechanism in the whole app.
 */
export default function CreatePostSheet({ isDark, onClose, onCreated }: Props) {
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const pick = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadToStorage(file, `market/posts/${Date.now()}-${file.name}`);
      setMediaUrl(url);
    } catch {
      setError('That photo could not be uploaded. You can still post the caption.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!caption.trim() && !mediaUrl) {
      setError('Add a caption or a photo first.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await marketApi.createPost({
        caption: caption.trim() || undefined,
        mediaUrl: mediaUrl ?? undefined,
        mediaType: mediaUrl ? 'image' : undefined,
      });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post');
    } finally {
      setSaving(false);
    }
  };

  const sheet = isDark ? 'bg-[#1A1C1F] text-white' : 'bg-white text-neutral-900';
  const field = isDark
    ? 'bg-[#22262A] border-[#2A2D31] text-white placeholder:text-neutral-500'
    : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder:text-neutral-400';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`w-full max-w-md rounded-t-3xl p-5 space-y-4 ${sheet}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">New post</h3>
          <button onClick={onClose} aria-label="Close">
            <X className="h-5 w-5 opacity-60" />
          </button>
        </div>

        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="New stock just landed — 3 pairs left…"
          rows={3}
          className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
        />

        {mediaUrl ? (
          <div className="relative">
            <img src={mediaUrl} alt="" className="max-h-56 w-full rounded-xl object-cover" />
            <button
              onClick={() => setMediaUrl(null)}
              className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white"
              aria-label="Remove photo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-4 text-xs font-semibold ${
              isDark ? 'border-neutral-600 text-neutral-400' : 'border-neutral-300 text-neutral-500'
            }`}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            {uploading ? 'Uploading…' : 'Add a photo'}
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void pick(e.target.files)}
        />

        {error && <p className="text-xs text-red-500">{error}</p>}

        <button
          onClick={() => void submit()}
          disabled={saving || uploading}
          className="w-full rounded-xl bg-[#0F8A5F] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Posting…' : 'Post'}
        </button>
      </motion.div>
    </div>
  );
}
