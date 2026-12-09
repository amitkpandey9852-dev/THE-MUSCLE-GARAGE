import { useCallback, useEffect, useRef, useState } from 'react';
import { gymConfig } from '../config/gymConfig';
import { normalizeIndianPhone } from './enquiry';

export type MembershipPlanType = 'Monthly' | 'Quarterly' | 'Yearly';
export type FeeStatus = 'Paid' | 'Pending';
export type MembershipHealthStatus = 'Active' | 'Due Soon' | 'Expired';
export type ReviewModerationStatus = 'approved' | 'pending' | 'hidden';
export type EnquiryStatus = 'New' | 'Contacted';
export type LiftExercise =
  | 'Bench Press'
  | 'Squat'
  | 'Deadlift'
  | 'Overhead Press';

export const LIFT_EXERCISES: LiftExercise[] = [
  'Bench Press',
  'Squat',
  'Deadlift',
  'Overhead Press',
];

export interface WorkoutDaySplit {
  day: string;
  focus: string;
  notes: string;
}

export interface GymMember {
  id: string;
  name: string;
  /** 10-digit normalized Indian mobile number; last 4 digits serve as member PIN. */
  phone: string;
  plan: MembershipPlanType;
  /** ISO date string YYYY-MM-DD */
  startDate: string;
  /** ISO date string YYYY-MM-DD */
  expiryDate: string;
  feeStatus: FeeStatus;
  trainer: string;
  workoutSplit: WorkoutDaySplit[];
}

export interface TrialEnquiryRecord {
  id: string;
  name: string;
  phone: string;
  preferredTime: string;
  planInterest?: string;
  createdAt: string;
  status: EnquiryStatus;
}

export interface MemberReviewRecord {
  id: string;
  name: string;
  rating: number;
  goal: string;
  message: string;
  status: ReviewModerationStatus;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  memberName: string;
  exercise: LiftExercise;
  weightKg: number;
  reps: string;
  monthLabel: string;
  verifiedBy: string;
  archived: boolean;
  createdAt: string;
}

const STORAGE_KEYS = {
  members: 'tmg_members_v1',
  enquiries: 'tmg_enquiries_v1',
  reviews: 'tmg_reviews_v1',
  leaderboard: 'tmg_leaderboard_v1',
  activeLeaderboardMonth: 'tmg_leaderboard_month_v1',
  requireApproval: 'tmg_require_review_approval_v1',
} as const;

/** Returns the current month & year label (e.g., "December 2026"). */
export function getCurrentMonthLabel(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/** Formats a Date as YYYY-MM-DD in local time. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Returns today's date offset by `deltaDays` as YYYY-MM-DD. */
function offsetIsoDate(deltaDays: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + deltaDays);
  return toIsoDate(d);
}

/** Adds `months` (1, 3, or 12) to an ISO date string and returns YYYY-MM-DD. */
export function addMonthsToIsoDate(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
  date.setMonth(date.getMonth() + months);
  return toIsoDate(date);
}

/** Formats YYYY-MM-DD cleanly for display (e.g., "14 Feb 2026"). */
export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Maps a plan name to its month duration. */
export function getPlanMonths(plan: MembershipPlanType): number {
  if (plan === 'Yearly') return 12;
  if (plan === 'Quarterly') return 3;
  return 1;
}

/**
 * Computes remaining days until expiry and classifies status:
 * - Expired: < 0 days
 * - Due Soon: 0..7 days
 * - Active: > 7 days
 */
export function getMembershipStatus(expiryDate: string): {
  remainingDays: number;
  status: MembershipHealthStatus;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [y, m, d] = expiryDate.split('-').map(Number);
  const expiry = new Date(y, (m || 1) - 1, d || 1);
  expiry.setHours(0, 0, 0, 0);

  const diffMs = expiry.getTime() - today.getTime();
  const remainingDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (remainingDays < 0) {
    return { remainingDays, status: 'Expired' };
  }
  if (remainingDays <= 7) {
    return { remainingDays, status: 'Due Soon' };
  }
  return { remainingDays, status: 'Active' };
}

/** Returns the 4-digit PIN derived from the last 4 digits of a member's phone. */
export function getMemberPin(phone: string): string {
  const clean = normalizeIndianPhone(phone);
  return clean.slice(-4);
}

/** Matches a member from a list using Member ID or 10-digit phone + 4-digit PIN. */
export function findMatchingMember(
  list: GymMember[],
  identifier: string,
  pin: string
): GymMember | null {
  const trimmedId = identifier.trim().toUpperCase();
  const cleanPhone = normalizeIndianPhone(identifier);
  const cleanPin = pin.replace(/\D/g, '').trim();

  if (!trimmedId || cleanPin.length !== 4) return null;

  return (
    list.find((m) => {
      const idMatches = m.id.toUpperCase() === trimmedId;
      const phoneMatches = cleanPhone.length === 10 && m.phone === cleanPhone;
      const pinMatches = getMemberPin(m.phone) === cleanPin;
      return (idMatches || phoneMatches) && pinMatches;
    }) ?? null
  );
}

/** Generates the next sequential Member ID (e.g., TMG-104). */
export function generateNextMemberId(existing: GymMember[]): string {
  const prefix = gymConfig.portal.memberIdPrefix;
  let maxNum = 100;
  for (const member of existing) {
    const match = member.id.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `${prefix}-${maxNum + 1}`;
}

/**
 * Default sample member accounts seeded on first load so both the Member Login
 * demo (ID: TMG-101, PIN: 0001) and Admin filter states work immediately.
 */
function createDefaultMembers(): GymMember[] {
  const baseSplit = gymConfig.portal.defaultWorkoutSplit;
  return [
    {
      id: 'TMG-101',
      name: 'Rahul Kumar (Demo)',
      phone: '9800000001',
      plan: 'Quarterly',
      startDate: offsetIsoDate(-36),
      expiryDate: offsetIsoDate(54),
      feeStatus: 'Paid',
      trainer: gymConfig.portal.defaultTrainer,
      workoutSplit: baseSplit,
    },
    {
      id: 'TMG-102',
      name: 'Rohit Singh',
      phone: '9800000002',
      plan: 'Monthly',
      startDate: offsetIsoDate(-25),
      expiryDate: offsetIsoDate(5),
      feeStatus: 'Pending',
      trainer: gymConfig.portal.defaultTrainer,
      workoutSplit: baseSplit,
    },
    {
      id: 'TMG-103',
      name: 'Ankit Verma',
      phone: '9800000003',
      plan: 'Monthly',
      startDate: offsetIsoDate(-38),
      expiryDate: offsetIsoDate(-8),
      feeStatus: 'Pending',
      trainer: gymConfig.portal.defaultTrainer,
      workoutSplit: baseSplit,
    },
  ];
}

/**
 * Starter leaderboard entries for the current month so visitors immediately see
 * the Gold / Silver / Bronze podium and ranked list (#4–#10) across exercises.
 * All records can be edited, deleted, or archived from the Admin Leaderboard tab.
 */
function createDefaultLeaderboard(): LeaderboardEntry[] {
  const monthLabel = getCurrentMonthLabel();
  const baseTime = Date.now();
  return [
    {
      id: 'LB-SEED-01',
      memberName: 'Aman Raj',
      exercise: 'Deadlift',
      weightKg: 170,
      reps: '1RM',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 800000).toISOString(),
    },
    {
      id: 'LB-SEED-02',
      memberName: 'Vikash Kumar',
      exercise: 'Squat',
      weightKg: 145,
      reps: '1RM',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 700000).toISOString(),
    },
    {
      id: 'LB-SEED-03',
      memberName: 'Rohit Singh',
      exercise: 'Deadlift',
      weightKg: 140,
      reps: '3 reps',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 600000).toISOString(),
    },
    {
      id: 'LB-SEED-04',
      memberName: 'Rahul Kumar',
      exercise: 'Bench Press',
      weightKg: 105,
      reps: '1RM',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 500000).toISOString(),
    },
    {
      id: 'LB-SEED-05',
      memberName: 'Saurabh Pandey',
      exercise: 'Squat',
      weightKg: 120,
      reps: '3 reps',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 400000).toISOString(),
    },
    {
      id: 'LB-SEED-06',
      memberName: 'Deepak Sharma',
      exercise: 'Bench Press',
      weightKg: 95,
      reps: '3 reps',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 300000).toISOString(),
    },
    {
      id: 'LB-SEED-07',
      memberName: 'Ankit Verma',
      exercise: 'Overhead Press',
      weightKg: 70,
      reps: '1RM',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 200000).toISOString(),
    },
    {
      id: 'LB-SEED-08',
      memberName: 'Manish Yadav',
      exercise: 'Overhead Press',
      weightKg: 60,
      reps: '5 reps',
      monthLabel,
      verifiedBy: 'Coach Vicky',
      archived: false,
      createdAt: new Date(baseTime - 100000).toISOString(),
    },
  ];
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors in restricted contexts
  }
}

// ============================================================================
// SUPABASE REST SYNC LAYER
// ============================================================================

interface SupabaseMemberRow {
  id: string;
  name: string;
  phone: string;
  plan: MembershipPlanType;
  start_date: string;
  expiry_date: string;
  fee_status: FeeStatus;
  trainer: string;
  workout_split: WorkoutDaySplit[] | null;
}

interface SupabaseEnquiryRow {
  id: string;
  name: string;
  phone: string;
  preferred_time: string;
  plan_interest: string | null;
  status: EnquiryStatus;
  created_at: string;
}

interface SupabaseReviewRow {
  id: string;
  name: string;
  rating: number;
  goal: string;
  message: string;
  status: ReviewModerationStatus;
  created_at: string;
}

interface SupabaseLeaderboardRow {
  id: string;
  member_name: string;
  exercise: LiftExercise;
  weight_kg: number;
  reps: string;
  month_label: string;
  verified_by: string;
  archived?: boolean | null;
  created_at: string;
}

function getSupabaseConfig() {
  const url = (
    (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
    gymConfig.portal.supabase.url
  )
    .trim()
    .replace(/\/+$/, '');

  const apiKey = (
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    gymConfig.portal.supabase.anonKey
  ).trim();

  return {
    enabled: Boolean(url && apiKey),
    url,
    apiKey,
    membersTable: gymConfig.portal.supabase.membersTable || 'gym_members',
    enquiriesTable: gymConfig.portal.supabase.enquiriesTable || 'gym_enquiries',
    reviewsTable: gymConfig.portal.supabase.reviewsTable || 'gym_reviews',
    leaderboardTable:
      gymConfig.portal.supabase.leaderboardTable || 'gym_leaderboard',
  };
}

/**
 * Builds PostgREST headers properly for both JWT anon keys (apikey + Bearer)
 * and opaque `sb_publishable_...` keys (apikey only).
 */
function buildSupabaseHeaders(
  apiKey: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    ...extra,
  };
  const isJwtKey =
    !apiKey.startsWith('sb_publishable_') && apiKey.split('.').length === 3;
  if (isJwtKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

function mapMemberToRow(member: GymMember): SupabaseMemberRow {
  return {
    id: member.id,
    name: member.name,
    phone: member.phone,
    plan: member.plan,
    start_date: member.startDate,
    expiry_date: member.expiryDate,
    fee_status: member.feeStatus,
    trainer: member.trainer,
    workout_split: member.workoutSplit,
  };
}

function mapRowToMember(row: SupabaseMemberRow): GymMember {
  return {
    id: row.id,
    name: row.name,
    phone: normalizeIndianPhone(row.phone),
    plan: row.plan,
    startDate: row.start_date,
    expiryDate: row.expiry_date,
    feeStatus: row.fee_status,
    trainer: row.trainer || gymConfig.portal.defaultTrainer,
    workoutSplit:
      Array.isArray(row.workout_split) && row.workout_split.length > 0
        ? row.workout_split
        : gymConfig.portal.defaultWorkoutSplit,
  };
}

interface SupabaseResult<T = unknown> {
  ok: boolean;
  data: T | null;
  error?: string;
}

async function parseSupabaseError(res: Response): Promise<string> {
  try {
    const json = (await res.json()) as {
      code?: string;
      message?: string;
      hint?: string;
    };
    if (json.code === '42501') {
      return `Supabase permission denied (42501): ${json.message ?? 'Missing GRANT/RLS policy for anon role'}. Run the GRANT + RLS SQL in Supabase SQL Editor.`;
    }
    return json.message
      ? `Supabase error (${res.status}): ${json.message}`
      : `Supabase request failed (HTTP ${res.status}).`;
  } catch {
    return `Supabase request failed (HTTP ${res.status}).`;
  }
}

async function supabaseFetchRows<T>(
  table: string,
  orderedQuery: string
): Promise<SupabaseResult<T[]>> {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) return { ok: false, data: null };

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${table}${orderedQuery}`, {
      method: 'GET',
      headers: buildSupabaseHeaders(cfg.apiKey),
    });
    if (res.ok) {
      return { ok: true, data: (await res.json()) as T[] };
    }
    // Fallback if a table was created without a `created_at` column
    if (res.status === 400 && orderedQuery.includes('order=')) {
      const fallbackRes = await fetch(`${cfg.url}/rest/v1/${table}?select=*`, {
        method: 'GET',
        headers: buildSupabaseHeaders(cfg.apiKey),
      });
      if (fallbackRes.ok) {
        return { ok: true, data: (await fallbackRes.json()) as T[] };
      }
      return { ok: false, data: null, error: await parseSupabaseError(fallbackRes) };
    }
    return { ok: false, data: null, error: await parseSupabaseError(res) };
  } catch {
    return {
      ok: false,
      data: null,
      error: 'Could not reach Supabase right now (working offline with local cache).',
    };
  }
}

async function supabaseMutate(
  table: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  query = '',
  body?: unknown,
  prefer = 'return=minimal'
): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) return { ok: false };

  try {
    const extraHeaders: Record<string, string> = { Prefer: prefer };
    if (body !== undefined) {
      extraHeaders['Content-Type'] = 'application/json';
    }
    const res = await fetch(`${cfg.url}/rest/v1/${table}${query}`, {
      method,
      headers: buildSupabaseHeaders(cfg.apiKey, extraHeaders),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (res.ok) return { ok: true };
    return { ok: false, error: await parseSupabaseError(res) };
  } catch {
    return {
      ok: false,
      error: 'Could not reach Supabase right now (saved locally only).',
    };
  }
}

function mapLeaderboardToRow(entry: LeaderboardEntry): SupabaseLeaderboardRow {
  return {
    id: entry.id,
    member_name: entry.memberName,
    exercise: entry.exercise,
    weight_kg: entry.weightKg,
    reps: entry.reps,
    month_label: entry.monthLabel,
    verified_by: entry.verifiedBy,
    archived: entry.archived,
    created_at: entry.createdAt,
  };
}

function mapRowToLeaderboard(row: SupabaseLeaderboardRow): LeaderboardEntry {
  const validExercise = LIFT_EXERCISES.includes(row.exercise)
    ? row.exercise
    : 'Bench Press';
  return {
    id: row.id,
    memberName: row.member_name,
    exercise: validExercise,
    weightKg: Number(row.weight_kg) || 0,
    reps: row.reps || '1RM',
    monthLabel: row.month_label || getCurrentMonthLabel(),
    verifiedBy: row.verified_by || 'Coach Vicky',
    archived: Boolean(row.archived),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

async function fetchAllFromSupabase(): Promise<{
  members: GymMember[] | null;
  enquiries: TrialEnquiryRecord[] | null;
  reviews: MemberReviewRecord[] | null;
  leaderboard: LeaderboardEntry[] | null;
  error: string | null;
  leaderboardError: string | null;
}> {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) {
    return {
      members: null,
      enquiries: null,
      reviews: null,
      leaderboard: null,
      error: null,
      leaderboardError: null,
    };
  }

  const [memberRes, enquiryRes, reviewRes, leaderboardRes] = await Promise.all([
    supabaseFetchRows<SupabaseMemberRow>(
      cfg.membersTable,
      '?select=*&order=created_at.desc'
    ),
    supabaseFetchRows<SupabaseEnquiryRow>(
      cfg.enquiriesTable,
      '?select=*&order=created_at.desc'
    ),
    supabaseFetchRows<SupabaseReviewRow>(
      cfg.reviewsTable,
      '?select=*&order=created_at.desc'
    ),
    supabaseFetchRows<SupabaseLeaderboardRow>(
      cfg.leaderboardTable,
      '?select=*&order=weight_kg.desc'
    ),
  ]);

  const firstError =
    memberRes.error || enquiryRes.error || reviewRes.error || null;

  return {
    members: memberRes.data ? memberRes.data.map(mapRowToMember) : null,
    enquiries: enquiryRes.data
      ? enquiryRes.data.map((row) => ({
          id: row.id,
          name: row.name,
          phone: normalizeIndianPhone(row.phone),
          preferredTime: row.preferred_time,
          planInterest: row.plan_interest ?? undefined,
          status: row.status,
          createdAt: row.created_at,
        }))
      : null,
    reviews: reviewRes.data
      ? reviewRes.data.map((row) => ({
          id: row.id,
          name: row.name,
          rating: row.rating,
          goal: row.goal,
          message: row.message,
          status: row.status,
          createdAt: row.created_at,
        }))
      : null,
    leaderboard: leaderboardRes.data
      ? leaderboardRes.data.map(mapRowToLeaderboard)
      : null,
    error: firstError,
    leaderboardError: leaderboardRes.error || null,
  };
}

/**
 * Central reactive store backed by Supabase cloud sync + localStorage cache
 * powering the Feedback section, Member Portal, and Admin Panel across devices.
 */
export function useGymStore() {
  const [members, setMembers] = useState<GymMember[]>(() => {
    const stored = readStorage<GymMember[] | null>(STORAGE_KEYS.members, null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    const defaults = createDefaultMembers();
    writeStorage(STORAGE_KEYS.members, defaults);
    return defaults;
  });

  const [enquiries, setEnquiries] = useState<TrialEnquiryRecord[]>(() =>
    readStorage<TrialEnquiryRecord[]>(STORAGE_KEYS.enquiries, [])
  );

  const [reviews, setReviews] = useState<MemberReviewRecord[]>(() =>
    readStorage<MemberReviewRecord[]>(STORAGE_KEYS.reviews, [])
  );

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const stored = readStorage<LeaderboardEntry[] | null>(
      STORAGE_KEYS.leaderboard,
      null
    );
    if (stored && Array.isArray(stored)) {
      return stored;
    }
    const defaults = createDefaultLeaderboard();
    writeStorage(STORAGE_KEYS.leaderboard, defaults);
    return defaults;
  });

  const [activeLeaderboardMonth, setActiveLeaderboardMonthState] =
    useState<string>(() =>
      readStorage<string>(
        STORAGE_KEYS.activeLeaderboardMonth,
        getCurrentMonthLabel()
      )
    );

  const [requireReviewApproval, setRequireReviewApprovalState] = useState<boolean>(
    () =>
      readStorage<boolean>(
        STORAGE_KEYS.requireApproval,
        gymConfig.portal.requireReviewApproval
      )
  );

  const [syncError, setSyncError] = useState<string | null>(null);
  const [leaderboardSyncError, setLeaderboardSyncError] = useState<string | null>(
    null
  );
  const [isSyncing, setIsSyncing] = useState(false);

  // Refs keep latest snapshots accessible outside React state updaters so network writes fire exactly once
  const membersRef = useRef<GymMember[]>(members);
  membersRef.current = members;
  const enquiriesRef = useRef<TrialEnquiryRecord[]>(enquiries);
  enquiriesRef.current = enquiries;
  const leaderboardRef = useRef<LeaderboardEntry[]>(leaderboard);
  leaderboardRef.current = leaderboard;
  const seededRemoteRef = useRef(false);
  const seededLeaderboardRemoteRef = useRef(false);

  const runMutation = useCallback(
    async (
      table: string,
      method: 'POST' | 'PATCH' | 'DELETE',
      query = '',
      body?: unknown,
      prefer = 'return=minimal'
    ) => {
      const result = await supabaseMutate(table, method, query, body, prefer);
      if (result.ok) {
        setSyncError(null);
      } else if (result.error) {
        setSyncError(result.error);
      }
      return result;
    },
    []
  );

  const runLeaderboardMutation = useCallback(
    async (
      method: 'POST' | 'PATCH' | 'DELETE',
      query = '',
      body?: unknown,
      prefer = 'return=minimal'
    ) => {
      const cfg = getSupabaseConfig();
      const result = await supabaseMutate(
        cfg.leaderboardTable,
        method,
        query,
        body,
        prefer
      );
      if (result.ok) {
        setLeaderboardSyncError(null);
      } else if (result.error) {
        setLeaderboardSyncError(result.error);
      }
      return result;
    },
    []
  );

  const refreshFromSupabase = useCallback(async (): Promise<{
    members: GymMember[];
  }> => {
    const cfg = getSupabaseConfig();
    if (!cfg.enabled) {
      return { members: membersRef.current };
    }

    setIsSyncing(true);
    const remote = await fetchAllFromSupabase();
    let resolvedMembers = membersRef.current;

    if (remote.error) {
      setSyncError(remote.error);
    } else {
      setSyncError(null);
    }

    if (remote.leaderboardError) {
      setLeaderboardSyncError(remote.leaderboardError);
    } else {
      setLeaderboardSyncError(null);
    }

    if (remote.members !== null) {
      if (remote.members.length > 0) {
        resolvedMembers = remote.members;
        setMembers(remote.members);
        writeStorage(STORAGE_KEYS.members, remote.members);
      } else if (!seededRemoteRef.current) {
        // Fresh empty Supabase table — seed demo accounts once so TMG-101 works everywhere
        seededRemoteRef.current = true;
        const defaults = createDefaultMembers();
        const seedRes = await runMutation(
          cfg.membersTable,
          'POST',
          '',
          defaults.map(mapMemberToRow),
          'resolution=ignore-duplicates,return=minimal'
        );
        if (seedRes.ok) {
          resolvedMembers = defaults;
          setMembers(defaults);
          writeStorage(STORAGE_KEYS.members, defaults);
        }
      }
    }

    if (remote.enquiries !== null) {
      setEnquiries(remote.enquiries);
      writeStorage(STORAGE_KEYS.enquiries, remote.enquiries);
    }

    if (remote.reviews !== null) {
      setReviews(remote.reviews);
      writeStorage(STORAGE_KEYS.reviews, remote.reviews);
    }

    if (remote.leaderboard !== null) {
      if (remote.leaderboard.length > 0) {
        setLeaderboard(remote.leaderboard);
        writeStorage(STORAGE_KEYS.leaderboard, remote.leaderboard);
      } else if (!seededLeaderboardRemoteRef.current) {
        // Fresh empty gym_leaderboard table — seed starter lifts once
        seededLeaderboardRemoteRef.current = true;
        const defaults =
          leaderboardRef.current.length > 0
            ? leaderboardRef.current
            : createDefaultLeaderboard();
        const seedRes = await runLeaderboardMutation(
          'POST',
          '',
          defaults.map(mapLeaderboardToRow),
          'resolution=ignore-duplicates,return=minimal'
        );
        if (seedRes.ok) {
          setLeaderboard(defaults);
          writeStorage(STORAGE_KEYS.leaderboard, defaults);
        }
      }
    }

    setIsSyncing(false);
    return { members: resolvedMembers };
  }, [runMutation, runLeaderboardMutation]);

  // Hydrate from Supabase on initial mount and whenever the browser tab regains focus
  useEffect(() => {
    void refreshFromSupabase();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshFromSupabase();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshFromSupabase]);

  const persistMembers = useCallback(
    (updater: (prev: GymMember[]) => GymMember[]) => {
      setMembers((prev) => {
        const next = updater(prev);
        writeStorage(STORAGE_KEYS.members, next);
        return next;
      });
    },
    []
  );

  const addMember = useCallback(
    (input: {
      name: string;
      phone: string;
      plan: MembershipPlanType;
      startDate: string;
      feeStatus: FeeStatus;
      trainer: string;
    }): GymMember => {
      const cleanPhone = normalizeIndianPhone(input.phone);
      const months = getPlanMonths(input.plan);
      const expiryDate = addMonthsToIsoDate(input.startDate, months);
      const cfg = getSupabaseConfig();

      const newMember: GymMember = {
        id: generateNextMemberId(membersRef.current),
        name: input.name.trim(),
        phone: cleanPhone,
        plan: input.plan,
        startDate: input.startDate,
        expiryDate,
        feeStatus: input.feeStatus,
        trainer: input.trainer.trim() || gymConfig.portal.defaultTrainer,
        workoutSplit: gymConfig.portal.defaultWorkoutSplit,
      };

      persistMembers((prev) => [newMember, ...prev]);
      void runMutation(
        cfg.membersTable,
        'POST',
        '',
        mapMemberToRow(newMember),
        'resolution=merge-duplicates,return=minimal'
      );

      return newMember;
    },
    [persistMembers, runMutation]
  );

  const updateMember = useCallback(
    (id: string, patch: Partial<Omit<GymMember, 'id'>>) => {
      const cfg = getSupabaseConfig();
      const dbPatch: Record<string, unknown> = {};
      if (patch.name !== undefined) dbPatch.name = patch.name;
      if (patch.phone !== undefined) dbPatch.phone = normalizeIndianPhone(patch.phone);
      if (patch.plan !== undefined) dbPatch.plan = patch.plan;
      if (patch.startDate !== undefined) dbPatch.start_date = patch.startDate;
      if (patch.expiryDate !== undefined) dbPatch.expiry_date = patch.expiryDate;
      if (patch.feeStatus !== undefined) dbPatch.fee_status = patch.feeStatus;
      if (patch.trainer !== undefined) dbPatch.trainer = patch.trainer;
      if (patch.workoutSplit !== undefined) dbPatch.workout_split = patch.workoutSplit;

      persistMembers((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                ...patch,
                phone: patch.phone ? normalizeIndianPhone(patch.phone) : m.phone,
              }
            : m
        )
      );

      if (Object.keys(dbPatch).length > 0) {
        void runMutation(
          cfg.membersTable,
          'PATCH',
          `?id=eq.${encodeURIComponent(id)}`,
          dbPatch
        );
      }
    },
    [persistMembers, runMutation]
  );

  const renewMember = useCallback(
    (id: string, months: 1 | 3 | 12) => {
      const target = membersRef.current.find((m) => m.id === id);
      if (!target) return;

      const plan: MembershipPlanType =
        months === 12 ? 'Yearly' : months === 3 ? 'Quarterly' : 'Monthly';
      const todayIso = toIsoDate(new Date());
      const { remainingDays } = getMembershipStatus(target.expiryDate);
      const baseDate = remainingDays >= 0 ? target.expiryDate : todayIso;
      const nextExpiry = addMonthsToIsoDate(baseDate, months);
      const nextStart = remainingDays < 0 ? todayIso : target.startDate;

      persistMembers((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                plan,
                startDate: nextStart,
                expiryDate: nextExpiry,
                feeStatus: 'Paid',
              }
            : m
        )
      );

      const cfg = getSupabaseConfig();
      void runMutation(
        cfg.membersTable,
        'PATCH',
        `?id=eq.${encodeURIComponent(id)}`,
        {
          plan,
          start_date: nextStart,
          expiry_date: nextExpiry,
          fee_status: 'Paid',
        }
      );
    },
    [persistMembers, runMutation]
  );

  const toggleMemberFeeStatus = useCallback(
    (id: string) => {
      const target = membersRef.current.find((m) => m.id === id);
      if (!target) return;
      const nextFee: FeeStatus = target.feeStatus === 'Paid' ? 'Pending' : 'Paid';

      persistMembers((prev) =>
        prev.map((m) => (m.id === id ? { ...m, feeStatus: nextFee } : m))
      );

      const cfg = getSupabaseConfig();
      void runMutation(
        cfg.membersTable,
        'PATCH',
        `?id=eq.${encodeURIComponent(id)}`,
        { fee_status: nextFee }
      );
    },
    [persistMembers, runMutation]
  );

  const deleteMember = useCallback(
    (id: string) => {
      const cfg = getSupabaseConfig();
      persistMembers((prev) => prev.filter((m) => m.id !== id));
      void runMutation(
        cfg.membersTable,
        'DELETE',
        `?id=eq.${encodeURIComponent(id)}`
      );
    },
    [persistMembers, runMutation]
  );

  const authenticateMember = useCallback(
    (identifier: string, pin: string): GymMember | null =>
      findMatchingMember(membersRef.current, identifier, pin),
    []
  );

  const addEnquiry = useCallback(
    (input: {
      name: string;
      phone: string;
      preferredTime: string;
      planInterest?: string;
    }) => {
      const cfg = getSupabaseConfig();
      const record: TrialEnquiryRecord = {
        id: `ENQ-${Date.now().toString(36).toUpperCase()}`,
        name: input.name.trim(),
        phone: normalizeIndianPhone(input.phone),
        preferredTime: input.preferredTime,
        planInterest: input.planInterest,
        createdAt: new Date().toISOString(),
        status: 'New',
      };
      setEnquiries((prev) => {
        const next = [record, ...prev];
        writeStorage(STORAGE_KEYS.enquiries, next);
        return next;
      });
      void runMutation(cfg.enquiriesTable, 'POST', '', {
        id: record.id,
        name: record.name,
        phone: record.phone,
        preferred_time: record.preferredTime,
        plan_interest: record.planInterest ?? null,
        status: record.status,
        created_at: record.createdAt,
      });
      return record;
    },
    [runMutation]
  );

  const toggleEnquiryStatus = useCallback(
    (id: string) => {
      const target = enquiriesRef.current.find((e) => e.id === id);
      if (!target) return;
      const nextStatus: EnquiryStatus =
        target.status === 'New' ? 'Contacted' : 'New';

      setEnquiries((prev) => {
        const next: TrialEnquiryRecord[] = prev.map((e) =>
          e.id === id ? { ...e, status: nextStatus } : e
        );
        writeStorage(STORAGE_KEYS.enquiries, next);
        return next;
      });

      const cfg = getSupabaseConfig();
      void runMutation(
        cfg.enquiriesTable,
        'PATCH',
        `?id=eq.${encodeURIComponent(id)}`,
        { status: nextStatus }
      );
    },
    [runMutation]
  );

  const deleteEnquiry = useCallback(
    (id: string) => {
      const cfg = getSupabaseConfig();
      setEnquiries((prev) => {
        const next = prev.filter((e) => e.id !== id);
        writeStorage(STORAGE_KEYS.enquiries, next);
        return next;
      });
      void runMutation(
        cfg.enquiriesTable,
        'DELETE',
        `?id=eq.${encodeURIComponent(id)}`
      );
    },
    [runMutation]
  );

  const submitReview = useCallback(
    (input: {
      name: string;
      rating: number;
      goal: string;
      message: string;
    }): MemberReviewRecord => {
      const cfg = getSupabaseConfig();
      const record: MemberReviewRecord = {
        id: `REV-${Date.now().toString(36).toUpperCase()}`,
        name: input.name.trim(),
        rating: Math.max(1, Math.min(5, Math.round(input.rating))),
        goal: input.goal.trim(),
        message: input.message.trim(),
        status: requireReviewApproval ? 'pending' : 'approved',
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => {
        const next = [record, ...prev];
        writeStorage(STORAGE_KEYS.reviews, next);
        return next;
      });
      void runMutation(cfg.reviewsTable, 'POST', '', {
        id: record.id,
        name: record.name,
        rating: record.rating,
        goal: record.goal,
        message: record.message,
        status: record.status,
        created_at: record.createdAt,
      });
      return record;
    },
    [requireReviewApproval, runMutation]
  );

  const updateReviewStatus = useCallback(
    (id: string, status: ReviewModerationStatus) => {
      const cfg = getSupabaseConfig();
      setReviews((prev) => {
        const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
        writeStorage(STORAGE_KEYS.reviews, next);
        return next;
      });
      void runMutation(
        cfg.reviewsTable,
        'PATCH',
        `?id=eq.${encodeURIComponent(id)}`,
        { status }
      );
    },
    [runMutation]
  );

  const deleteReview = useCallback(
    (id: string) => {
      const cfg = getSupabaseConfig();
      setReviews((prev) => {
        const next = prev.filter((r) => r.id !== id);
        writeStorage(STORAGE_KEYS.reviews, next);
        return next;
      });
      void runMutation(
        cfg.reviewsTable,
        'DELETE',
        `?id=eq.${encodeURIComponent(id)}`
      );
    },
    [runMutation]
  );

  const setRequireReviewApproval = useCallback((nextValue: boolean) => {
    setRequireReviewApprovalState(nextValue);
    writeStorage(STORAGE_KEYS.requireApproval, nextValue);
  }, []);

  const persistLeaderboard = useCallback(
    (updater: (prev: LeaderboardEntry[]) => LeaderboardEntry[]) => {
      setLeaderboard((prev) => {
        const next = updater(prev);
        writeStorage(STORAGE_KEYS.leaderboard, next);
        return next;
      });
    },
    []
  );

  const setActiveLeaderboardMonth = useCallback((monthLabel: string) => {
    const clean = monthLabel.trim() || getCurrentMonthLabel();
    setActiveLeaderboardMonthState(clean);
    writeStorage(STORAGE_KEYS.activeLeaderboardMonth, clean);
  }, []);

  const addLeaderboardEntry = useCallback(
    (input: {
      memberName: string;
      exercise: LiftExercise;
      weightKg: number;
      reps: string;
      monthLabel: string;
      verifiedBy: string;
    }): LeaderboardEntry => {
      const record: LeaderboardEntry = {
        id: `LB-${Date.now().toString(36).toUpperCase()}`,
        memberName: input.memberName.trim(),
        exercise: input.exercise,
        weightKg: Math.max(1, Math.round(input.weightKg * 10) / 10),
        reps: input.reps.trim() || '1RM',
        monthLabel: input.monthLabel.trim() || activeLeaderboardMonth,
        verifiedBy: input.verifiedBy.trim() || 'Coach Vicky',
        archived: false,
        createdAt: new Date().toISOString(),
      };

      persistLeaderboard((prev) => [record, ...prev]);
      void runLeaderboardMutation(
        'POST',
        '',
        mapLeaderboardToRow(record),
        'resolution=merge-duplicates,return=minimal'
      );
      return record;
    },
    [activeLeaderboardMonth, persistLeaderboard, runLeaderboardMutation]
  );

  const updateLeaderboardEntry = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          LeaderboardEntry,
          | 'memberName'
          | 'exercise'
          | 'weightKg'
          | 'reps'
          | 'monthLabel'
          | 'verifiedBy'
          | 'archived'
        >
      >
    ) => {
      const dbPatch: Record<string, unknown> = {};
      if (patch.memberName !== undefined) dbPatch.member_name = patch.memberName.trim();
      if (patch.exercise !== undefined) dbPatch.exercise = patch.exercise;
      if (patch.weightKg !== undefined) {
        dbPatch.weight_kg = Math.max(1, Math.round(patch.weightKg * 10) / 10);
      }
      if (patch.reps !== undefined) dbPatch.reps = patch.reps.trim() || '1RM';
      if (patch.monthLabel !== undefined) dbPatch.month_label = patch.monthLabel.trim();
      if (patch.verifiedBy !== undefined) dbPatch.verified_by = patch.verifiedBy.trim();
      if (patch.archived !== undefined) dbPatch.archived = patch.archived;

      persistLeaderboard((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...patch,
                weightKg:
                  patch.weightKg !== undefined
                    ? Math.max(1, Math.round(patch.weightKg * 10) / 10)
                    : item.weightKg,
              }
            : item
        )
      );

      if (Object.keys(dbPatch).length > 0) {
        void runLeaderboardMutation(
          'PATCH',
          `?id=eq.${encodeURIComponent(id)}`,
          dbPatch
        );
      }
    },
    [persistLeaderboard, runLeaderboardMutation]
  );

  const deleteLeaderboardEntry = useCallback(
    (id: string) => {
      persistLeaderboard((prev) => prev.filter((item) => item.id !== id));
      void runLeaderboardMutation('DELETE', `?id=eq.${encodeURIComponent(id)}`);
    },
    [persistLeaderboard, runLeaderboardMutation]
  );

  const archiveLeaderboardForNewMonth = useCallback(
    (nextMonthLabel: string) => {
      const cleanMonth = nextMonthLabel.trim() || getCurrentMonthLabel();
      setActiveLeaderboardMonth(cleanMonth);

      const activeIds = leaderboardRef.current
        .filter((entry) => !entry.archived)
        .map((entry) => entry.id);

      if (activeIds.length === 0) return;

      persistLeaderboard((prev) =>
        prev.map((entry) =>
          entry.archived ? entry : { ...entry, archived: true }
        )
      );

      void runLeaderboardMutation('PATCH', '?archived=eq.false', {
        archived: true,
      });
    },
    [persistLeaderboard, runLeaderboardMutation, setActiveLeaderboardMonth]
  );

  return {
    members,
    enquiries,
    reviews,
    leaderboard,
    activeLeaderboardMonth,
    requireReviewApproval,
    syncError,
    leaderboardSyncError,
    isSyncing,
    refreshFromSupabase,
    addMember,
    updateMember,
    renewMember,
    toggleMemberFeeStatus,
    deleteMember,
    authenticateMember,
    addEnquiry,
    toggleEnquiryStatus,
    deleteEnquiry,
    submitReview,
    updateReviewStatus,
    deleteReview,
    setRequireReviewApproval,
    setActiveLeaderboardMonth,
    addLeaderboardEntry,
    updateLeaderboardEntry,
    deleteLeaderboardEntry,
    archiveLeaderboardForNewMonth,
  };
}

export type GymStore = ReturnType<typeof useGymStore>;
