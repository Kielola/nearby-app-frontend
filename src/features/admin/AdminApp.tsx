import { useCallback, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { auth } from '../../firebase';
import { apiRequest } from '../../lib/api/httpClient';
import ReportsQueue from './ReportsQueue';

export interface Report {
  id: string;
  targetType: 'user' | 'listing' | 'post' | 'group_message';
  targetId: string | null;
  reason: string;
  status: 'open' | 'actioned' | 'dismissed';
  createdAt: string;
  resolvedAt: string | null;
  resolutionNote: string | null;
  reporterName: string;
  targetName: string;
  targetIsBanned: boolean;
  targetPreview: string | null;
}

interface Overview {
  openReports: number;
  totalReports: number;
  users: number;
  vendors: number;
  listings: number;
}

/**
 * The moderation desk.
 *
 * A separate screen from the app, at `/admin`, because it is not something a
 * person holds in their hand. It is still the same bundle and the same auth —
 * the backend decides who gets in, and every route re-checks `is_admin`, so
 * hiding this page is a convenience rather than the control.
 *
 * Deliberately minimal: the queue, the reason, the thing that was reported, and
 * two buttons. Anything more elaborate would be a queue nobody clears.
 */
export default function AdminApp() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [overview, setOverview] = useState<Overview | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [status, setStatus] = useState<'open' | 'actioned' | 'dismissed' | 'all'>('open');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setChecking(false);
    });
  }, []);

  const loadAll = useCallback(
    async (nextStatus = status) => {
      setLoading(true);
      setError(null);
      try {
        const me = await apiRequest<{ isAdmin: boolean }>('/admin/me');
        if (!me.isAdmin) {
          setIsAdmin(false);
          setError('This account is not an admin.');
          return;
        }
        setIsAdmin(true);
        const [o, r] = await Promise.all([
          apiRequest<Overview>('/admin/overview'),
          apiRequest<{ reports: Report[] }>('/admin/reports', { query: { status: nextStatus } }),
        ]);
        setOverview(o);
        setReports(r.reports);
      } catch (err) {
        setIsAdmin(false);
        setError(err instanceof Error ? err.message : 'Could not reach the server');
      } finally {
        setLoading(false);
      }
    },
    [status],
  );

  useEffect(() => {
    if (user) void loadAll();
  }, [user, loadAll]);

  const signIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in');
    } finally {
      setSigningIn(false);
    }
  };

  const resolve = async (report: Report, action: 'actioned' | 'dismissed', banTarget: boolean) => {
    setBusyId(report.id);
    try {
      await apiRequest(`/admin/reports/${report.id}/resolve`, {
        method: 'POST',
        body: { action, banTarget, note: note.trim() || undefined },
      });
      setNote('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resolve that report');
    } finally {
      setBusyId(null);
    }
  };

  const shell = 'min-h-screen bg-neutral-950 text-neutral-100';
  const panel = 'rounded-2xl border border-neutral-800 bg-neutral-900';

  if (checking) {
    return (
      <div className={`${shell} flex items-center justify-center`}>
        <p className="text-sm text-neutral-400">Checking session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`${shell} flex items-center justify-center p-6`}>
        <div className={`${panel} w-full max-w-sm p-6`}>
          <h1 className="text-lg font-bold">Nearby · Moderation</h1>
          <p className="mt-1 text-xs text-neutral-400">Sign in with an admin account.</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="mt-4 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-sm outline-none focus:border-[#0F8A5F]"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void signIn()}
            placeholder="Password"
            className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-sm outline-none focus:border-[#0F8A5F]"
          />
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          <button
            onClick={() => void signIn()}
            disabled={signingIn || !email.trim() || !password}
            className="mt-3 w-full rounded-xl bg-[#0F8A5F] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {signingIn ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className={`${shell} flex items-center justify-center p-6`}>
        <div className={`${panel} max-w-sm p-6 text-center`}>
          <h1 className="text-lg font-bold">Not an admin</h1>
          <p className="mt-2 text-sm text-neutral-400">
            This account cannot open the moderation desk. Admin access is granted in the database,
            never from the app.
          </p>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          <button
            onClick={() => void signOut(auth)}
            className="mt-4 rounded-xl border border-neutral-700 px-4 py-2 text-xs font-semibold"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${shell} p-5`}>
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Moderation queue</h1>
            <p className="text-xs text-neutral-400">{user.email}</p>
          </div>
          <button
            onClick={() => void signOut(auth)}
            className="rounded-xl border border-neutral-700 px-3 py-2 text-xs font-semibold"
          >
            Sign out
          </button>
        </header>

        {overview && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[
              ['Open', overview.openReports],
              ['All reports', overview.totalReports],
              ['Users', overview.users],
              ['Vendors', overview.vendors],
              ['Listings', overview.listings],
            ].map(([label, value]) => (
              <div key={String(label)} className={`${panel} px-3 py-2.5`}>
                <p className="text-[11px] uppercase tracking-wide text-neutral-500">{label}</p>
                <p className="text-lg font-bold">{value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          {(['open', 'actioned', 'dismissed', 'all'] as const).map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatus(s);
                void loadAll(s);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                status === s ? 'bg-[#0F8A5F] text-white' : 'bg-neutral-900 text-neutral-400'
              }`}
            >
              {s}
            </button>
          ))}
          <button
            onClick={() => void loadAll()}
            className="ml-auto rounded-full border border-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-300"
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>

        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Resolution note (optional, applies to the next action)"
          className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs outline-none focus:border-[#0F8A5F]"
        />

        {reports.length === 0 && !loading && (
          <div className={`${panel} p-8 text-center text-sm text-neutral-400`}>
            Nothing in this queue.
          </div>
        )}

        <ReportsQueue reports={reports} busyId={busyId} onResolve={(r, a, b) => void resolve(r, a, b)} />
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    </div>
  );
}
