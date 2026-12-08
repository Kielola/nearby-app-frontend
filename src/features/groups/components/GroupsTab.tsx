import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Users, Search, ChevronRight, X, Loader2, MapPin, Hash } from 'lucide-react';
import { groupsApi, type Group, type MyGroup, type GroupKind } from '../api';

interface Props {
  isDark: boolean;
  town?: string;
  onOpenGroup: (group: Group | MyGroup) => void;
  onToast?: (message: string) => void;
}

/**
 * The groups list.
 *
 * Two sections, because they answer two different questions: "what am I already
 * in" and "what exists near me". Official town and interest groups appear in
 * both — joining one does not make it disappear from discovery, it just moves
 * it into your list as well.
 */
export default function GroupsTab({ isDark, town, onOpenGroup, onToast }: Props) {
  const [mine, setMine] = useState<MyGroup[]>([]);
  const [discover, setDiscover] = useState<Group[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [myGroups, publicGroups] = await Promise.all([
        groupsApi.mine(),
        groupsApi.list({ town, limit: 30 }),
      ]);
      setMine(myGroups);
      setDiscover(publicGroups);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [town]);

  const joinedIds = useMemo(() => new Set(mine.map((g) => g.id)), [mine]);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return discover;
    return discover.filter(
      (g) =>
        g.name.toLowerCase().includes(needle) ||
        (g.description ?? '').toLowerCase().includes(needle) ||
        (g.town ?? '').toLowerCase().includes(needle) ||
        (g.interest ?? '').toLowerCase().includes(needle),
    );
  }, [discover, query]);

  const join = async (group: Group) => {
    setJoiningId(group.id);
    try {
      await groupsApi.join(group.id);
      onToast?.(`Joined ${group.name}`);
      await load();
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Could not join');
    } finally {
      setJoiningId(null);
    }
  };

  const card = isDark
    ? 'bg-[#1A1C1F] border-[#2A2D31]'
    : 'bg-white border-[#ECECEC]';
  const muted = isDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div className={`px-5 pt-5 pb-24 space-y-6 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Groups</h1>
          <p className={`text-sm mt-1 ${muted}`}>
            {town ? `Area and interest groups around ${town}` : 'Area and interest groups'}
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-1.5 rounded-full bg-[#0F8A5F] px-3.5 py-2 text-xs font-semibold text-white"
        >
          <Plus className="w-4 h-4" /> New
        </button>
      </header>

      {/* Search */}
      <div className={`flex items-center gap-2 rounded-2xl border px-4 py-3 ${card}`}>
        <Search className={`w-4 h-4 ${muted}`} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search groups"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-500"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label="Clear search">
            <X className={`w-4 h-4 ${muted}`} />
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading groups…
        </div>
      )}

      {error && (
        <div className={`rounded-2xl border p-4 text-sm ${card} text-red-500`}>
          {error}
          <button onClick={() => void load()} className="ml-2 underline">
            Retry
          </button>
        </div>
      )}

      {/* Your groups */}
      {mine.length > 0 && (
        <section className="space-y-2">
          <h2 className={`text-xs font-semibold uppercase tracking-widest ${muted}`}>
            Your groups · {mine.length}
          </h2>
          {mine.map((group) => (
            <button
              key={group.id}
              onClick={() => onOpenGroup(group)}
              className={`w-full flex items-center gap-3 rounded-2xl border p-3 text-left ${card}`}
            >
              <GroupAvatar group={group} isDark={isDark} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{group.name}</p>
                <p className={`text-xs truncate ${muted}`}>
                  {formatCount(group.memberCount)} members
                  {group.myRole === 'owner' ? ' · You own this' : ''}
                </p>
              </div>
              <ChevronRight className={`w-4 h-4 ${muted}`} />
            </button>
          ))}
        </section>
      )}

      {/* Discover */}
      <section className="space-y-2">
        <h2 className={`text-xs font-semibold uppercase tracking-widest ${muted}`}>
          {query ? 'Search results' : 'Discover nearby'}
        </h2>
        {!loading && visible.length === 0 && (
          <div className={`rounded-2xl border p-6 text-center text-sm ${card} ${muted}`}>
            No groups match that yet. Create one — it takes a name.
          </div>
        )}
        {visible.map((group) => {
          const joined = joinedIds.has(group.id);
          return (
            <div
              key={group.id}
              className={`flex items-center gap-3 rounded-2xl border p-3 ${card}`}
            >
              <button onClick={() => onOpenGroup(group)} className="flex flex-1 items-center gap-3 text-left min-w-0">
                <GroupAvatar group={group} isDark={isDark} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{group.name}</p>
                  <p className={`text-xs truncate ${muted}`}>
                    {formatCount(group.memberCount)} members
                    {group.town ? ` · ${group.town}` : group.interest ? ` · ${group.interest}` : ''}
                  </p>
                </div>
              </button>
              {joined ? (
                <span className="text-xs font-medium text-[#0F8A5F]">Joined</span>
              ) : (
                <button
                  onClick={() => void join(group)}
                  disabled={joiningId === group.id}
                  className="rounded-full bg-[#0F8A5F] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {joiningId === group.id ? 'Joining…' : 'Join'}
                </button>
              )}
            </div>
          );
        })}
      </section>

      {creating && (
        <CreateGroupSheet
          isDark={isDark}
          defaultTown={town}
          onClose={() => setCreating(false)}
          onCreated={async (group) => {
            setCreating(false);
            onToast?.(`${group.name} created`);
            await load();
            onOpenGroup(group);
          }}
        />
      )}
    </div>
  );
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function GroupAvatar({ group, isDark }: { group: Group; isDark: boolean }) {
  const Icon = group.kind === 'town' ? MapPin : group.kind === 'interest' ? Hash : Users;
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
        isDark ? 'bg-[#22262A] text-[#0F8A5F]' : 'bg-[#EAF6F0] text-[#0F8A5F]'
      }`}
    >
      {group.coverUrl ? (
        <img src={group.coverUrl} alt="" className="h-11 w-11 rounded-2xl object-cover" />
      ) : (
        <Icon className="h-5 w-5" />
      )}
    </div>
  );
}

function CreateGroupSheet({
  isDark,
  defaultTown,
  onClose,
  onCreated,
}: {
  isDark: boolean;
  defaultTown?: string;
  onClose: () => void;
  onCreated: (group: Group) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<GroupKind>('custom');
  const [town, setTown] = useState(defaultTown ?? '');
  const [interest, setInterest] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (name.trim().length < 3) {
      setError('Give the group a name of at least 3 characters.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const group = await groupsApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        kind,
        town: kind === 'town' ? town.trim() || undefined : undefined,
        interest: kind === 'interest' ? interest.trim() || undefined : undefined,
      });
      onCreated(group);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the group');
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
          <h3 className="text-lg font-semibold">New group</h3>
          <button onClick={onClose} aria-label="Close">
            <X className="h-5 w-5 opacity-60" />
          </button>
        </div>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Group name"
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this group for? (optional)"
          rows={2}
          className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
        />

        <div className="flex gap-2">
          {(['custom', 'town', 'interest'] as GroupKind[]).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold capitalize ${
                kind === k
                  ? 'border-[#0F8A5F] bg-[#0F8A5F] text-white'
                  : 'border-neutral-300 text-neutral-500'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {kind === 'town' && (
          <input
            value={town}
            onChange={(e) => setTown(e.target.value)}
            placeholder="Town (e.g. Osogbo)"
            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
          />
        )}
        {kind === 'interest' && (
          <input
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            placeholder="Interest (e.g. Football)"
            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${field}`}
          />
        )}

        {error && <p className="text-xs text-red-500">{error}</p>}

        <button
          onClick={() => void submit()}
          disabled={saving}
          className="w-full rounded-xl bg-[#0F8A5F] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Creating…' : 'Create group'}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-neutral-500">
          Anyone can join. There is no member limit.
        </p>
      </motion.div>
    </div>
  );
}
