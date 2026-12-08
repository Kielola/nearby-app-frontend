import { useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { reportsApi, type ReportTargetType } from './api';

interface Props {
  isDark: boolean;
  targetType: ReportTargetType;
  targetId: string;
  /** What is being reported, so the sheet can say it back plainly. */
  targetLabel: string;
  onClose: () => void;
  onToast?: (message: string) => void;
}

const REASONS = [
  'Scam or fraud',
  'Fake item or fake account',
  'Offensive content',
  'Harassment',
  'Wrong category or spam',
  'Something else',
];

/**
 * Report a listing, post, seller or message.
 *
 * Deliberately short: one tap on a reason, optional detail, done. A report form
 * that asks for an essay gets abandoned, and an abandoned report helps nobody.
 * The success message is deliberately plain — it does not promise an outcome or
 * a timeframe we cannot keep.
 */
export default function ReportSheet({
  isDark,
  targetType,
  targetId,
  targetLabel,
  onClose,
  onToast,
}: Props) {
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sheet = isDark ? 'bg-[#1A1C1F] text-white' : 'bg-white text-neutral-900';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';
  const field = isDark
    ? 'bg-[#22262A] border-[#2A2D31] text-white placeholder:text-neutral-500'
    : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder:text-neutral-400';

  const submit = async () => {
    if (!reason) return;
    setSending(true);
    setError(null);
    try {
      await reportsApi.create({
        targetType,
        targetId,
        // The chosen reason leads, so the queue can be sorted without reading
        // free text, and the detail rides along after it.
        reason: detail.trim() ? `${reason} — ${detail.trim()}` : reason,
      });
      onToast?.('Report sent. Thank you.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the report');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        className={`max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-4 ${sheet}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-bold">Report</h2>
          </div>
          <button onClick={onClose} aria-label="Close">
            <X className={`h-5 w-5 ${muted}`} />
          </button>
        </div>

        <p className={`mb-3 truncate text-xs ${muted}`}>{targetLabel}</p>

        <div className="space-y-2">
          {REASONS.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left text-sm ${
                reason === r
                  ? 'border-[#0F8A5F] text-[#0F8A5F]'
                  : isDark
                    ? 'border-[#2A2D31]'
                    : 'border-neutral-200'
              }`}
            >
              {r}
              {reason === r && <span className="text-xs font-semibold">Selected</span>}
            </button>
          ))}
        </div>

        <textarea
          value={detail}
          onChange={(e) => setDetail(e.target.value.slice(0, 500))}
          rows={3}
          placeholder="Anything else we should know? (optional)"
          className={`mt-3 w-full rounded-xl border px-3 py-2 text-sm outline-none ${field}`}
        />

        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

        <button
          onClick={() => void submit()}
          disabled={!reason || sending}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#0F8A5F] py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {sending && <Loader2 className="h-4 w-4 animate-spin" />} Send report
        </button>

        <p className={`mt-2 text-center text-[11px] ${muted}`}>
          Reports are reviewed by a person. We will not tell the other account who reported them.
        </p>
      </div>
    </div>
  );
}
