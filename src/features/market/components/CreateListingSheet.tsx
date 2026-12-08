import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X, Camera, Loader2 } from 'lucide-react';
import { uploadToStorage, hasValidCloudinaryConfig } from '../../../firebase';
import { marketApi, type ListingDetail } from '../api';

interface Props {
  isDark: boolean;
  town?: string;
  coords?: { lat: number; lng: number } | null;
  onClose: () => void;
  onCreated: (listing: ListingDetail) => void;
}

const CATEGORIES = ['Phones', 'Fashion', 'Home', 'Vehicles', 'Food', 'Services', 'Other'];

/**
 * Publish a listing.
 *
 * Photos go to Cloudinary with the same unsigned preset the profile picture
 * already uses — no new service, no card on file. If the upload fails the
 * listing can still be published without a photo, because a seller with a slow
 * connection should not lose the advert they just typed.
 */
export default function CreateListingSheet({ isDark, town, coords, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [category, setCategory] = useState('Phones');
  const [condition, setCondition] = useState<'new' | 'used'>('used');
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const pickPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 8 - photos.length)) {
        try {
          const url = await uploadToStorage(file, `market/${Date.now()}-${file.name}`);
          uploaded.push(url);
        } catch {
          // Keep going: one bad photo must not discard the others.
        }
      }
      setPhotos((prev) => [...prev, ...uploaded].slice(0, 8));
      if (uploaded.length === 0) {
        setError('Photos could not be uploaded. You can still publish without them.');
      }
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (title.trim().length < 3) {
      setError('Give the listing a title of at least 3 characters.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const naira = Number(price.replace(/[^0-9]/g, ''));
      const listing = await marketApi.createListing({
        title: title.trim(),
        description: description.trim() || undefined,
        // ₦ typed by a person, kobo stored in the database.
        priceKobo: price.trim() ? Math.round(naira * 100) : null,
        isNegotiable: negotiable,
        category,
        condition,
        town,
        latitude: coords?.lat,
        longitude: coords?.lng,
        photos,
      });
      onCreated(listing);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish the listing');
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
        className={`max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 space-y-4 ${sheet}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Sell something</h3>
          <button onClick={onClose} aria-label="Close">
            <X className="h-5 w-5 opacity-60" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {photos.map((url) => (
            <div key={url} className="relative h-20 w-20 shrink-0">
              <img src={url} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <button
                onClick={() => setPhotos((prev) => prev.filter((p) => p !== url))}
                className="absolute -right-1 -top-1 rounded-full bg-black/70 p-0.5 text-white"
                aria-label="Remove photo"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {photos.length < 8 && (
            <button
              onClick={() => fileRef.current?.click()}
              className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed ${
                isDark ? 'border-neutral-600 text-neutral-400' : 'border-neutral-300 text-neutral-500'
              }`}
            >
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Camera className="h-5 w-5" />
                  <span className="text-[10px]">Add photo</span>
                </>
              )}
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => void pickPhotos(e.target.files)}
        />
        {!hasValidCloudinaryConfig && (
          <p className="text-[11px] text-amber-500">
            Photo uploads are not configured on this build — listings can still be published
            without a photo.
          </p>
        )}

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you selling?"
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe it — condition, size, anything a buyer should know"
          rows={3}
          className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
        />
        <div className="flex gap-2">
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price in ₦"
            inputMode="numeric"
            className={`flex-1 rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
          />
          <button
            onClick={() => setNegotiable((v) => !v)}
            className={`rounded-xl border px-3 py-3 text-xs font-semibold ${
              negotiable ? 'border-[#0F8A5F] text-[#0F8A5F]' : 'border-neutral-300 text-neutral-500'
            }`}
          >
            {negotiable ? 'Negotiable' : 'Fixed'}
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                category === c
                  ? 'bg-[#0F8A5F] text-white'
                  : isDark
                    ? 'bg-[#22262A] text-neutral-300'
                    : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {(['used', 'new'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCondition(c)}
              className={`flex-1 rounded-xl border py-2 text-xs font-semibold capitalize ${
                condition === c
                  ? 'border-[#0F8A5F] bg-[#0F8A5F] text-white'
                  : 'border-neutral-300 text-neutral-500'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <button
          onClick={() => void submit()}
          disabled={saving || uploading}
          className="w-full rounded-xl bg-[#0F8A5F] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Publishing…' : 'Publish listing'}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-neutral-500">
          Buyers message you in Chat. Payment is agreed between you — this app does not take
          payments.
        </p>
      </motion.div>
    </div>
  );
}
