import type { Report } from './AdminApp';

type Props = {
  reports: Report[];
  busyId: string | null;
  onResolve: (report: Report, action: 'actioned' | 'dismissed', banTarget: boolean) => void;
};

/**
 * The queue itself, separated from the page that loads it.
 *
 * Presentational on purpose: the harness screenshots this with canned rows, and
 * keeping the actions as props means the screenshot exercises the same markup
 * and the same buttons the real desk renders.
 */
// The panel surface, matching AdminApp's dark desk. Duplicated here rather than
// imported from the page so this component has no dependency on it beyond the
// row type.
const panel = 'rounded-2xl border border-neutral-800 bg-neutral-900';

export default function ReportsQueue({ reports, busyId, onResolve }: Props) {
  return (
        <div className="space-y-3">
          {reports.map((report) => (
            <article key={report.id} className={`${panel} p-4`}>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-full bg-neutral-800 px-2 py-0.5 font-semibold uppercase tracking-wide text-neutral-300">
                  {report.targetType.replace('_', ' ')}
                </span>
                <span className="text-neutral-500">
                  Reported by {report.reporterName} · {new Date(report.createdAt).toLocaleString()}
                </span>
                {report.status !== 'open' && (
                  <span className="ml-auto rounded-full bg-neutral-800 px-2 py-0.5 capitalize text-neutral-300">
                    {report.status}
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm font-semibold">
                Against {report.targetName}
                {report.targetIsBanned && (
                  <span className="ml-2 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">
                    banned
                  </span>
                )}
              </p>

              {report.targetPreview && (
                <p className="mt-1 truncate rounded-lg bg-neutral-950 px-3 py-2 text-xs text-neutral-400">
                  “{report.targetPreview}”
                </p>
              )}

              <p className="mt-2 text-sm text-neutral-300">{report.reason}</p>

              {report.status === 'open' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => onResolve(report, 'actioned', false)}
                    disabled={busyId === report.id}
                    className="rounded-lg bg-[#0F8A5F] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Action, keep account
                  </button>
                  <button
                    onClick={() => onResolve(report, 'actioned', true)}
                    disabled={busyId === report.id}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Action and ban
                  </button>
                  <button
                    onClick={() => onResolve(report, 'dismissed', false)}
                    disabled={busyId === report.id}
                    className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-semibold text-neutral-300 disabled:opacity-50"
                  >
                    Dismiss
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-neutral-500">
                  Resolved {report.resolvedAt ? new Date(report.resolvedAt).toLocaleString() : ''}
                  {report.resolutionNote ? ` — ${report.resolutionNote}` : ''}
                </p>
              )}
            </article>
          ))}
        </div>

  );
}
