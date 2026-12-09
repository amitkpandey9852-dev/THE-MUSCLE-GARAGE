import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  LIFT_EXERCISES,
  type GymStore,
  type LeaderboardEntry,
  type LiftExercise,
} from '../utils/gymStore';

interface AdminLeaderboardTabProps {
  store: GymStore;
}

const SUPABASE_LEADERBOARD_SQL = `create table if not exists public.gym_leaderboard (
  id text primary key,
  member_name text not null,
  exercise text not null,
  weight_kg numeric not null,
  reps text not null default '1RM',
  month_label text not null,
  verified_by text not null default 'Coach Vicky',
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.gym_leaderboard enable row level security;
grant usage on schema public to anon;
grant select, insert, update, delete on table public.gym_leaderboard to anon;

drop policy if exists "Allow anon access gym_leaderboard" on public.gym_leaderboard;
create policy "Allow anon access gym_leaderboard"
  on public.gym_leaderboard for all to anon
  using (true) with check (true);`;

function getNextMonthLabel(): string {
  const next = new Date();
  next.setMonth(next.getMonth() + 1);
  return next.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * 4th Admin Panel tab ("Leaderboard") supporting full CRUD on strength records,
 * inline weight/rep editing when records are broken, monthly archive/reset,
 * and Supabase gym_leaderboard sync status with one-click SQL helper.
 */
export function AdminLeaderboardTab({ store }: AdminLeaderboardTabProps) {
  const [exerciseFilter, setExerciseFilter] = useState<'All' | LiftExercise>('All');
  const [viewMode, setViewMode] = useState<'active' | 'archived'>('active');

  // Add lift form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [exercise, setExercise] = useState<LiftExercise>('Bench Press');
  const [weightKg, setWeightKg] = useState('');
  const [reps, setReps] = useState('1RM');
  const [monthLabel, setMonthLabel] = useState(store.activeLeaderboardMonth);
  const [verifiedBy, setVerifiedBy] = useState('Coach Vicky');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    memberName: string;
    exercise: LiftExercise;
    weightKg: string;
    reps: string;
    monthLabel: string;
    verifiedBy: string;
  } | null>(null);
  const [editError, setEditError] = useState('');

  // Delete & Archive confirmations (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showArchivePanel, setShowArchivePanel] = useState(false);
  const [nextMonthInput, setNextMonthInput] = useState(() => getNextMonthLabel());
  const [copiedSql, setCopiedSql] = useState(false);

  const activeRecords = useMemo(
    () => store.leaderboard.filter((e) => !e.archived),
    [store.leaderboard]
  );
  const archivedRecords = useMemo(
    () => store.leaderboard.filter((e) => e.archived),
    [store.leaderboard]
  );

  const topLiftKg = useMemo(() => {
    if (activeRecords.length === 0) return 0;
    return Math.max(...activeRecords.map((r) => r.weightKg));
  }, [activeRecords]);

  const visibleRecords = useMemo(() => {
    const base = viewMode === 'active' ? activeRecords : archivedRecords;
    const filtered =
      exerciseFilter === 'All'
        ? base
        : base.filter((e) => e.exercise === exerciseFilter);
    return [...filtered].sort((a, b) => b.weightKg - a.weightKg);
  }, [activeRecords, archivedRecords, viewMode, exerciseFilter]);

  const handleAddSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const cleanName = memberName.trim();
    const parsedWeight = Number.parseFloat(weightKg);

    if (cleanName.length < 2) {
      setFormError('Please enter the member’s full name.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 500) {
      setFormError('Please enter a valid weight in kg (e.g., 100 or 142.5).');
      return;
    }

    const created = store.addLeaderboardEntry({
      memberName: cleanName,
      exercise,
      weightKg: parsedWeight,
      reps: reps.trim() || '1RM',
      monthLabel: monthLabel.trim() || store.activeLeaderboardMonth,
      verifiedBy: verifiedBy.trim() || 'Coach Vicky',
    });

    setFormSuccess(
      `Added ${created.memberName} — ${created.exercise} ${created.weightKg} kg (${created.reps}).`
    );
    setMemberName('');
    setWeightKg('');
    setReps('1RM');
    setShowAddForm(false);
    setViewMode('active');
  };

  const startEditing = (entry: LeaderboardEntry) => {
    setEditingId(entry.id);
    setEditError('');
    setEditDraft({
      memberName: entry.memberName,
      exercise: entry.exercise,
      weightKg: String(entry.weightKg),
      reps: entry.reps,
      monthLabel: entry.monthLabel,
      verifiedBy: entry.verifiedBy,
    });
  };

  const saveEdit = () => {
    if (!editingId || !editDraft) return;
    const cleanName = editDraft.memberName.trim();
    const parsedWeight = Number.parseFloat(editDraft.weightKg);

    if (cleanName.length < 2) {
      setEditError('Member name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 500) {
      setEditError('Enter a valid weight in kg.');
      return;
    }

    store.updateLeaderboardEntry(editingId, {
      memberName: cleanName,
      exercise: editDraft.exercise,
      weightKg: parsedWeight,
      reps: editDraft.reps.trim() || '1RM',
      monthLabel: editDraft.monthLabel.trim() || store.activeLeaderboardMonth,
      verifiedBy: editDraft.verifiedBy.trim() || 'Coach Vicky',
    });

    setEditingId(null);
    setEditDraft(null);
    setEditError('');
  };

  const handleArchiveMonth = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanMonth = nextMonthInput.trim() || getNextMonthLabel();
    store.archiveLeaderboardForNewMonth(cleanMonth);
    setMonthLabel(cleanMonth);
    setShowArchivePanel(false);
    setFormSuccess(
      `Archived previous lifts and started fresh board for ${cleanMonth}.`
    );
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_LEADERBOARD_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  return (
    <div className="space-y-5">
      {/* Supabase gym_leaderboard notice (only shown if table not yet created / unreachable) */}
      {store.leaderboardSyncError && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold text-amber-100">
                Supabase `gym_leaderboard` Sync Notice (Saved Locally)
              </p>
              <p className="mt-0.5 leading-relaxed text-amber-200/90">
                {store.leaderboardSyncError} Create the `gym_leaderboard` table in your Supabase SQL Editor to enable cross-device leaderboard sync.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopySql()}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded border border-amber-400/50 bg-[#141417] px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              {copiedSql ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>SQL Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Table SQL</span>
                </>
              )}
            </button>
            <button
              type="button"
              disabled={store.isSyncing}
              onClick={() => void store.refreshFromSupabase()}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded border border-amber-400/50 bg-[#141417] px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${store.isSyncing ? 'animate-spin' : ''}`}
              />
              <span>Retry</span>
            </button>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-md border border-white/10 bg-[#101013] p-3">
          <p className="text-[11px] text-[#A1A1AA]">Active Month</p>
          <p className="mt-0.5 truncate text-sm font-bold text-[#FAFAFA] sm:text-base">
            {store.activeLeaderboardMonth}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-[#101013] p-3">
          <p className="text-[11px] text-[#A1A1AA]">Active Lifts</p>
          <p className="tabular-nums mt-0.5 text-xl font-bold text-[#FAFAFA]">
            {activeRecords.length}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-[#101013] p-3">
          <p className="text-[11px] text-amber-300">Heaviest Lift</p>
          <p className="tabular-nums mt-0.5 text-xl font-bold text-amber-300">
            {topLiftKg > 0 ? `${topLiftKg} kg` : '—'}
          </p>
        </div>
        <div className="rounded-md border border-white/10 bg-[#101013] p-3">
          <p className="text-[11px] text-[#A1A1AA]">Archived Lifts</p>
          <p className="tabular-nums mt-0.5 text-xl font-bold text-[#D4D4D8]">
            {archivedRecords.length}
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...LIFT_EXERCISES] as const).map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setExerciseFilter(ex)}
              className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded border px-2.5 text-xs font-medium transition-colors ${
                exerciseFilter === ex
                  ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA]'
                  : 'border-white/10 bg-[#101013] text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              {ex}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-white/10 bg-[#101013] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('active')}
              className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition-colors ${
                viewMode === 'active'
                  ? 'bg-[#1B1B20] text-[#FAFAFA]'
                  : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              Active ({activeRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('archived')}
              className={`cursor-pointer rounded px-2.5 py-1 font-semibold transition-colors ${
                viewMode === 'archived'
                  ? 'bg-[#1B1B20] text-[#FAFAFA]'
                  : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              Archived ({archivedRecords.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowArchivePanel((prev) => !prev);
              setShowAddForm(false);
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-white/15 bg-[#1B1B20] px-3 text-xs font-semibold text-[#D4D4D8] hover:border-[#E11D48]/50 hover:text-[#FAFAFA]"
          >
            <Archive className="h-3.5 w-3.5 text-[#E11D48]" />
            <span>New Month / Archive</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMonthLabel(store.activeLeaderboardMonth);
              setShowAddForm((prev) => !prev);
              setShowArchivePanel(false);
              setFormError('');
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#E11D48] px-3.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
          >
            <Plus className="h-4 w-4" />
            <span>{showAddForm ? 'Close Form' : 'Add Lift Record'}</span>
          </button>
        </div>
      </div>

      {formSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{formSuccess}</span>
        </div>
      )}

      {/* Archive / Reset for New Month Panel */}
      {showArchivePanel && (
        <form
          onSubmit={handleArchiveMonth}
          className="rounded-lg border border-amber-500/35 bg-[#101013] p-4 sm:p-5"
        >
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            Reset &amp; Archive Board for a New Month
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
            This moves all {activeRecords.length} currently active lifts into the Archive tab so the public Strength Leaderboard starts clean for the new month. Archived records can still be viewed or restored anytime.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-[#D4D4D8]">
                New Month Title
              </label>
              <input
                type="text"
                value={nextMonthInput}
                onChange={(e) => setNextMonthInput(e.target.value)}
                placeholder="e.g., January 2027"
                className="mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#E11D48] px-4 text-xs font-semibold text-white hover:bg-[#BE123C]"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>Archive &amp; Start Month</span>
              </button>
              <button
                type="button"
                onClick={() => setShowArchivePanel(false)}
                className="min-h-[40px] cursor-pointer rounded-md border border-white/10 px-3 text-xs font-medium text-[#A1A1AA] hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Add New Lift Record Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-lg border border-white/15 bg-[#101013] p-4 sm:p-5"
        >
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            Add Verified Strength Record
          </h3>

          {formError && (
            <p
              role="alert"
              className="mt-2.5 flex items-center gap-1.5 text-xs text-[#FB7185]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{formError}</span>
            </p>
          )}

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Member Name *
              </label>
              <input
                type="text"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="e.g., Aman Raj"
                className="mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Exercise *
              </label>
              <select
                value={exercise}
                onChange={(e) => setExercise(e.target.value as LiftExercise)}
                className="mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              >
                {LIFT_EXERCISES.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Max Weight (kg) *
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="500"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g., 110"
                className="tabular-nums mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Reps (e.g. 1RM / 3 reps)
              </label>
              <input
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="1RM"
                className="mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Month Label
              </label>
              <input
                type="text"
                value={monthLabel}
                onChange={(e) => setMonthLabel(e.target.value)}
                placeholder="December 2026"
                className="mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D4D4D8]">
                Verified By
              </label>
              <input
                type="text"
                value={verifiedBy}
                onChange={(e) => setVerifiedBy(e.target.value)}
                placeholder="Coach Vicky"
                className="mt-1 block min-h-[40px] w-full rounded-md border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[38px] cursor-pointer rounded-md border border-white/10 px-3.5 text-xs font-medium text-[#A1A1AA] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[38px] cursor-pointer rounded-md bg-[#E11D48] px-4 text-xs font-semibold text-white hover:bg-[#BE123C]"
            >
              Save Lift Record
            </button>
          </div>
        </form>
      )}

      {/* Records List */}
      {visibleRecords.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/15 bg-[#101013] p-8 text-center text-sm text-[#A1A1AA]">
          {viewMode === 'archived'
            ? 'No archived leaderboard entries yet.'
            : 'No lift records match this filter. Click "Add Lift Record" to post one.'}
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleRecords.map((entry, idx) => {
            const isEditing = editingId === entry.id && editDraft !== null;
            const isConfirmingDelete = confirmDeleteId === entry.id;

            if (isEditing && editDraft) {
              return (
                <div
                  key={entry.id}
                  className="rounded-lg border border-[#E11D48]/60 bg-[#101013] p-4"
                >
                  <p className="text-xs font-semibold text-[#FAFAFA]">
                    Update Lift Record
                  </p>
                  {editError && (
                    <p className="mt-2 text-xs text-[#FB7185]">{editError}</p>
                  )}

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA]">
                        Member Name
                      </label>
                      <input
                        type="text"
                        value={editDraft.memberName}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            memberName: e.target.value,
                          })
                        }
                        className="mt-1 block min-h-[38px] w-full rounded border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA]">
                        Exercise
                      </label>
                      <select
                        value={editDraft.exercise}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            exercise: e.target.value as LiftExercise,
                          })
                        }
                        className="mt-1 block min-h-[38px] w-full rounded border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA]"
                      >
                        {LIFT_EXERCISES.map((ex) => (
                          <option key={ex} value={ex}>
                            {ex}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA]">
                        Weight (kg)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={editDraft.weightKg}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            weightKg: e.target.value,
                          })
                        }
                        className="tabular-nums mt-1 block min-h-[38px] w-full rounded border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA]">
                        Reps
                      </label>
                      <input
                        type="text"
                        value={editDraft.reps}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            reps: e.target.value,
                          })
                        }
                        className="mt-1 block min-h-[38px] w-full rounded border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA]">
                        Month Label
                      </label>
                      <input
                        type="text"
                        value={editDraft.monthLabel}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            monthLabel: e.target.value,
                          })
                        }
                        className="mt-1 block min-h-[38px] w-full rounded border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA]">
                        Verified By
                      </label>
                      <input
                        type="text"
                        value={editDraft.verifiedBy}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            verifiedBy: e.target.value,
                          })
                        }
                        className="mt-1 block min-h-[38px] w-full rounded border border-white/10 bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA]"
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="min-h-[34px] cursor-pointer rounded border border-white/10 px-3 text-xs text-[#A1A1AA] hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded bg-[#E11D48] px-3.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Save Record</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-white/10 bg-[#101013] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border font-display text-lg ${
                      viewMode === 'active' && idx === 0
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                        : viewMode === 'active' && idx === 1
                          ? 'border-zinc-300/40 bg-zinc-300/10 text-zinc-200'
                          : viewMode === 'active' && idx === 2
                            ? 'border-orange-400/45 bg-orange-500/15 text-orange-300'
                            : 'border-white/10 bg-[#141417] text-[#A1A1AA]'
                    }`}
                  >
                    {viewMode === 'active' ? `#${idx + 1}` : <Trophy className="h-4 w-4" />}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-[#FAFAFA]">
                        {entry.memberName}
                      </span>
                      <span className="text-xs font-medium text-[#E11D48]">
                        {entry.exercise}
                      </span>
                      <span className="tabular-nums text-sm font-bold text-[#FAFAFA]">
                        · {entry.weightKg} kg
                      </span>
                      <span className="tabular-nums text-xs text-[#A1A1AA]">
                        ({entry.reps})
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#A1A1AA]">
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <ShieldCheck className="h-3 w-3" />
                        <span>Verified by {entry.verifiedBy}</span>
                      </span>
                      <span>·</span>
                      <span>{entry.monthLabel}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {entry.archived ? (
                    <button
                      type="button"
                      onClick={() =>
                        store.updateLeaderboardEntry(entry.id, {
                          archived: false,
                        })
                      }
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restore</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEditing(entry)}
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded border border-white/15 bg-[#141417] px-2.5 text-xs font-medium text-[#D4D4D8] hover:border-[#E11D48]/50 hover:text-[#FAFAFA]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                  )}

                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          store.deleteLeaderboardEntry(entry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[34px] cursor-pointer rounded bg-[#E11D48] px-2.5 text-xs font-semibold text-white"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[34px] cursor-pointer rounded border border-white/10 px-2 text-xs text-[#A1A1AA]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      aria-label={`Delete lift record for ${entry.memberName}`}
                      className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded border border-white/10 bg-[#141417] text-[#A1A1AA] hover:border-[#E11D48] hover:text-[#FDA4AF]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
