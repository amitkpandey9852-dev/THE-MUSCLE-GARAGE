import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageCircle,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Trophy,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { gymConfig } from '../config/gymConfig';
import { normalizeIndianPhone } from '../utils/enquiry';
import {
  formatDisplayDate,
  getMemberPin,
  getMembershipStatus,
  toIsoDate,
  type FeeStatus,
  type GymMember,
  type GymStore,
  type MembershipHealthStatus,
  type MembershipPlanType,
  type ReviewModerationStatus,
  type WorkoutDaySplit,
} from '../utils/gymStore';
import { AdminLeaderboardTab } from './AdminLeaderboardTab';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: GymStore;
}

type AdminTab = 'members' | 'enquiries' | 'reviews' | 'leaderboard';
type MemberFilter = 'All' | MembershipHealthStatus;
type ReviewFilter = 'all' | ReviewModerationStatus;

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildEnquiryReplyUrl(phone: string, name: string, preferredTime: string): string {
  const cleanPhone = normalizeIndianPhone(phone);
  const text = `Hi ${name}, this is ${gymConfig.identity.name} (Surajgarha). Thanks for booking your free trial for ${preferredTime}. Looking forward to seeing you at the gym!`;
  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
}

function buildFeeReminderWhatsAppUrl(
  member: GymMember,
  remainingDays: number
): string {
  const cleanPhone = normalizeIndianPhone(member.phone);
  const timingPhrase =
    remainingDays < 0
      ? `expired on ${formatDisplayDate(member.expiryDate)}`
      : remainingDays === 0
        ? `expires today (${formatDisplayDate(member.expiryDate)})`
        : `is expiring in ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'} (${formatDisplayDate(member.expiryDate)})`;

  const text = [
    `Hi ${member.name}, friendly reminder from ${gymConfig.identity.name} (RajaBazar, Surajgarha).`,
    `Your ${member.plan} membership (ID: ${member.id}) ${timingPhrase}.`,
    `Please renew your fee at the gym desk or reply here to keep your training uninterrupted. See you on the floor!`,
  ].join('\n');

  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * PIN-protected Admin Login & Management Panel with 3 tabs:
 * 1. Members (add, edit, quick renew, toggle Paid/Pending, search/filter, delete)
 * 2. Enquiries (view Free Trial form submissions + one-click WhatsApp reply)
 * 3. Feedback & Reviews (approve, hide, delete, and toggle auto-approval)
 */
export function AdminPortalModal({
  isOpen,
  onClose,
  store,
}: AdminPortalModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('members');

  // Members tab state
  const [memberSearch, setMemberSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<MemberFilter>('All');
  const [showAddMemberForm, setShowAddMemberForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPlan, setNewPlan] = useState<MembershipPlanType>('Monthly');
  const [newStartDate, setNewStartDate] = useState(() => toIsoDate(new Date()));
  const [newFeeStatus, setNewFeeStatus] = useState<FeeStatus>('Paid');
  const [newTrainer, setNewTrainer] = useState(gymConfig.portal.defaultTrainer);
  const [addMemberError, setAddMemberError] = useState('');
  const [addMemberSuccess, setAddMemberSuccess] = useState('');

  // Inline member edit state
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    phone: string;
    plan: MembershipPlanType;
    startDate: string;
    expiryDate: string;
    feeStatus: FeeStatus;
    trainer: string;
    workoutSplit: WorkoutDaySplit[];
  } | null>(null);
  const [editShowSplit, setEditShowSplit] = useState(false);
  const [editError, setEditError] = useState('');

  // Inline delete confirmation IDs (avoids window.confirm)
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);
  const [confirmDeleteEnquiryId, setConfirmDeleteEnquiryId] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  // Reviews tab filter
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handlePinSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pinInput.trim() === gymConfig.portal.adminPin.trim()) {
      setIsAuthenticated(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect Admin PIN. Please try again.');
    }
  };

  const handleAdminSignOut = () => {
    setIsAuthenticated(false);
    setPinInput('');
    setPinError('');
    setEditingMemberId(null);
    setEditDraft(null);
  };

  const handleAddMemberSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddMemberError('');
    setAddMemberSuccess('');

    const trimmedName = newName.trim();
    const cleanPhone = normalizeIndianPhone(newPhone);

    if (trimmedName.length < 2) {
      setAddMemberError('Enter the member’s full name (at least 2 characters).');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setAddMemberError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!newStartDate) {
      setAddMemberError('Select a valid start date.');
      return;
    }

    const created = store.addMember({
      name: trimmedName,
      phone: cleanPhone,
      plan: newPlan,
      startDate: newStartDate,
      feeStatus: newFeeStatus,
      trainer: newTrainer,
    });

    setAddMemberSuccess(
      `Added ${created.name} (${created.id}) · Member Login PIN: ${getMemberPin(created.phone)}`
    );
    setNewName('');
    setNewPhone('');
    setNewPlan('Monthly');
    setNewStartDate(toIsoDate(new Date()));
    setNewFeeStatus('Paid');
    setNewTrainer(gymConfig.portal.defaultTrainer);
  };

  const startEditingMember = (member: GymMember) => {
    setEditingMemberId(member.id);
    setEditDraft({
      name: member.name,
      phone: member.phone,
      plan: member.plan,
      startDate: member.startDate,
      expiryDate: member.expiryDate,
      feeStatus: member.feeStatus,
      trainer: member.trainer,
      workoutSplit: member.workoutSplit.map((day) => ({ ...day })),
    });
    setEditShowSplit(false);
    setEditError('');
    setConfirmDeleteMemberId(null);
  };

  const saveMemberEdit = (memberId: string) => {
    if (!editDraft) return;
    const cleanPhone = normalizeIndianPhone(editDraft.phone);
    if (editDraft.name.trim().length < 2) {
      setEditError('Name must be at least 2 characters.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setEditError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    store.updateMember(memberId, {
      name: editDraft.name.trim(),
      phone: cleanPhone,
      plan: editDraft.plan,
      startDate: editDraft.startDate,
      expiryDate: editDraft.expiryDate,
      feeStatus: editDraft.feeStatus,
      trainer: editDraft.trainer.trim() || gymConfig.portal.defaultTrainer,
      workoutSplit: editDraft.workoutSplit,
    });
    setEditingMemberId(null);
    setEditDraft(null);
    setEditError('');
  };

  // Compute member counts + members expiring within 7 days (0..7 days left)
  const memberStats = store.members.reduce(
    (acc, member) => {
      const { status, remainingDays } = getMembershipStatus(member.expiryDate);
      acc.total += 1;
      if (status === 'Active') acc.active += 1;
      if (status === 'Due Soon') acc.dueSoon += 1;
      if (status === 'Expired') acc.expired += 1;
      if (member.feeStatus === 'Pending') acc.pendingFees += 1;
      if (remainingDays >= 0 && remainingDays <= 7) {
        acc.expiringWithin7Days += 1;
      }
      return acc;
    },
    {
      total: 0,
      active: 0,
      dueSoon: 0,
      expired: 0,
      pendingFees: 0,
      expiringWithin7Days: 0,
    }
  );

  const expiringWithin7DaysMembers = store.members
    .map((member) => ({
      member,
      ...getMembershipStatus(member.expiryDate),
    }))
    .filter((item) => item.remainingDays >= 0 && item.remainingDays <= 7)
    .sort((a, b) => a.remainingDays - b.remainingDays);

  const pendingFeeMembers = store.members
    .filter((m) => m.feeStatus === 'Pending')
    .map((member) => ({
      member,
      ...getMembershipStatus(member.expiryDate),
    }));

  const filteredMembers = store.members.filter((member) => {
    const { status } = getMembershipStatus(member.expiryDate);
    if (memberFilter !== 'All' && status !== memberFilter) {
      return false;
    }
    if (!memberSearch.trim()) return true;
    const q = memberSearch.trim().toLowerCase();
    return (
      member.name.toLowerCase().includes(q) ||
      member.id.toLowerCase().includes(q) ||
      member.phone.includes(q)
    );
  });

  const filteredReviews = store.reviews.filter((review) =>
    reviewFilter === 'all' ? true : review.status === reviewFilter
  );

  const pendingReviewsCount = store.reviews.filter(
    (r) => r.status === 'pending'
  ).length;
  const newEnquiriesCount = store.enquiries.filter(
    (e) => e.status === 'New'
  ).length;

  const newPhoneDigits = normalizeIndianPhone(newPhone);
  const derivedPinPreview =
    newPhoneDigits.length === 10 ? newPhoneDigits.slice(-4) : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="admin-portal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Management Panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/85 p-3 backdrop-blur-md sm:p-4"
        >
          <motion.div
            key="admin-portal-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className={`relative flex w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0C10]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_72px_rgba(0,0,0,0.85)] backdrop-blur-xl will-change-transform ${
              isAuthenticated ? 'max-h-[92vh] max-w-5xl' : 'max-w-md'
            }`}
          >
        {!isAuthenticated ? (
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div>
                <p className="eyebrow-label text-[10px]">
                  Management Access
                </p>
                <h2 className="font-display heading-metallic mt-0.5 text-3xl tracking-tight">
                  Admin Login
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin login"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FAFAFA] hover:border-[#E11D48]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handlePinSubmit}
              noValidate
              className="space-y-4 p-5 sm:p-6"
            >
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Enter the 6-digit Admin PIN to manage members, view free trial enquiries, and moderate member reviews.
              </p>

              <div>
                <label
                  htmlFor="admin-pin-input"
                  className="block text-xs font-semibold text-[#D4D4D8]"
                >
                  Admin PIN
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-pin-input"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Enter Admin PIN"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    className="tabular-nums block min-h-[44px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] pl-10 pr-11 text-sm tracking-widest text-[#FAFAFA] placeholder-[#52525B] placeholder:tracking-normal focus:border-[#E11D48] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#A1A1AA] hover:text-[#FAFAFA]"
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {pinError && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-[#E11D48]/40 bg-[#E11D48]/10 px-3 py-2 text-xs text-[#FDA4AF]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{pinError}</span>
                </p>
              )}

              <button
                type="submit"
                className="btn-crimson-shimmer flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              >
                Unlock Admin Panel
              </button>

              <p className="text-[11px] leading-relaxed text-[#71717A]">
                Tip: You can change the Admin PIN anytime in{' '}
                <code className="text-[#A1A1AA]">src/config/gymConfig.ts</code>.
              </p>
            </form>
          </div>
        ) : (
          <>
            {/* Admin Header */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div>
                <p className="eyebrow-label text-[10px]">
                  {gymConfig.identity.name} · Admin Panel
                </p>
                <h2 className="font-display heading-metallic mt-0.5 text-2xl tracking-tight sm:text-3xl">
                  Gym Management Dashboard
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleAdminSignOut}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-[#E4E4E7] hover:border-white/25"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Lock</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FAFAFA] hover:border-[#E11D48]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quick Stats & Fee Expiry Alerts Bar (Visible Across All Tabs) */}
            <div className="shrink-0 border-b border-white/[0.07] bg-[#08080B] px-4 py-3 sm:px-6">
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300/80">
                    Active Members
                  </p>
                  <p className="tabular-nums mt-0.5 text-lg font-bold text-emerald-300 sm:text-xl">
                    {memberStats.active}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300/80">
                    Pending Fees
                  </p>
                  <p className="tabular-nums mt-0.5 text-lg font-bold text-amber-300 sm:text-xl">
                    {memberStats.pendingFees}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E11D48]/30 bg-[#E11D48]/[0.08] px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FDA4AF]">
                    Expiring ≤ 7 Days
                  </p>
                  <p className="tabular-nums mt-0.5 text-lg font-bold text-[#FAFAFA] sm:text-xl">
                    {memberStats.expiringWithin7Days}
                  </p>
                </div>
              </div>

              {(expiringWithin7DaysMembers.length > 0 ||
                pendingFeeMembers.length > 0) && (
                <div className="mt-2.5 max-h-32 space-y-1.5 overflow-y-auto pr-1">
                  {expiringWithin7DaysMembers.map(({ member, remainingDays }) => (
                    <div
                      key={`exp-${member.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-[#0C0C10] px-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <AlertTriangle
                          className="h-3.5 w-3.5 shrink-0 text-amber-300"
                          aria-hidden="true"
                        />
                        <span className="truncate font-semibold text-[#FAFAFA]">
                          {member.name}
                        </span>
                        <span className="tabular-nums text-[11px] text-[#71717A]">
                          ({member.id})
                        </span>
                        <span className="tabular-nums rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          {remainingDays === 0
                            ? 'Expires Today'
                            : `Expires in ${remainingDays}d`}
                        </span>
                      </div>

                      <a
                        href={buildFeeReminderWhatsAppUrl(member, remainingDays)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[28px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#E11D48] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#BE123C]"
                      >
                        <MessageCircle className="h-3 w-3" aria-hidden="true" />
                        <span>Send WhatsApp Fee Reminder</span>
                      </a>
                    </div>
                  ))}

                  {expiringWithin7DaysMembers.length === 0 &&
                    pendingFeeMembers.slice(0, 3).map(({ member, remainingDays }) => (
                      <div
                        key={`pend-${member.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-[#0C0C10] px-3 py-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <AlertTriangle
                            className="h-3.5 w-3.5 shrink-0 text-amber-300"
                            aria-hidden="true"
                          />
                          <span className="truncate font-semibold text-[#FAFAFA]">
                            {member.name}
                          </span>
                          <span className="tabular-nums text-[11px] text-[#71717A]">
                            ({member.id})
                          </span>
                          <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                            Fee Pending
                          </span>
                        </div>

                        <a
                          href={buildFeeReminderWhatsAppUrl(member, remainingDays)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[28px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#E11D48] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#BE123C]"
                        >
                          <MessageCircle className="h-3 w-3" aria-hidden="true" />
                          <span>Send WhatsApp Fee Reminder</span>
                        </a>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* 4 Primary Admin Tabs */}
            <div
              role="tablist"
              aria-label="Admin sections"
              className="flex shrink-0 gap-1 overflow-x-auto border-b border-white/[0.07] bg-[#0C0C10] px-4 pt-2 sm:px-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'members'}
                onClick={() => setActiveTab('members')}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === 'members'
                    ? 'border-[#E11D48] text-[#FAFAFA]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Members</span>
                <span className="tabular-nums text-xs text-[#71717A]">
                  ({store.members.length})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'enquiries'}
                onClick={() => setActiveTab('enquiries')}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === 'enquiries'
                    ? 'border-[#E11D48] text-[#FAFAFA]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <ClipboardList className="h-4 w-4" />
                <span>Enquiries</span>
                <span className="tabular-nums text-xs text-[#71717A]">
                  ({store.enquiries.length}
                  {newEnquiriesCount > 0 ? ` · ${newEnquiriesCount} new` : ''})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                onClick={() => setActiveTab('reviews')}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === 'reviews'
                    ? 'border-[#E11D48] text-[#FAFAFA]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                <span>Feedback &amp; Reviews</span>
                <span className="tabular-nums text-xs text-[#71717A]">
                  ({store.reviews.length}
                  {pendingReviewsCount > 0 ? ` · ${pendingReviewsCount} pending` : ''})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'leaderboard'}
                onClick={() => setActiveTab('leaderboard')}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === 'leaderboard'
                    ? 'border-[#E11D48] text-[#FAFAFA]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Trophy className="h-4 w-4 text-amber-300" />
                <span>Leaderboard</span>
                <span className="tabular-nums text-xs text-[#71717A]">
                  ({store.leaderboard.filter((e) => !e.archived).length})
                </span>
              </button>
            </div>

            {/* Scrollable Tab Panel */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {store.syncError && (
                <div
                  role="alert"
                  className="mb-5 flex flex-col justify-between gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                    <span>{store.syncError}</span>
                  </div>
                  <button
                    type="button"
                    disabled={store.isSyncing}
                    onClick={() => void store.refreshFromSupabase()}
                    className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded border border-amber-400/50 bg-[#141417] px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${store.isSyncing ? 'animate-spin' : ''}`}
                    />
                    <span>{store.isSyncing ? 'Syncing...' : 'Retry Sync'}</span>
                  </button>
                </div>
              )}

              {/* TAB 1: MEMBERS */}
              {activeTab === 'members' && (
                <div className="space-y-5">
                  {/* Summary Metrics */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div className="rounded-md border border-[#27272E] bg-[#101013] p-3">
                      <p className="text-[11px] text-[#A1A1AA]">Total Members</p>
                      <p className="tabular-nums mt-1 text-xl font-bold text-[#FAFAFA]">
                        {memberStats.total}
                      </p>
                    </div>
                    <div className="rounded-md border border-[#27272E] bg-[#101013] p-3">
                      <p className="text-[11px] text-[#A1A1AA]">Active</p>
                      <p className="tabular-nums mt-1 text-xl font-bold text-emerald-400">
                        {memberStats.active}
                      </p>
                    </div>
                    <div className="rounded-md border border-[#27272E] bg-[#101013] p-3">
                      <p className="text-[11px] text-[#A1A1AA]">Due Soon</p>
                      <p className="tabular-nums mt-1 text-xl font-bold text-amber-300">
                        {memberStats.dueSoon}
                      </p>
                    </div>
                    <div className="rounded-md border border-[#27272E] bg-[#101013] p-3">
                      <p className="text-[11px] text-[#A1A1AA]">Expired</p>
                      <p className="tabular-nums mt-1 text-xl font-bold text-[#FDA4AF]">
                        {memberStats.expired}
                      </p>
                    </div>
                    <div className="col-span-2 rounded-md border border-[#27272E] bg-[#101013] p-3 sm:col-span-1">
                      <p className="text-[11px] text-[#A1A1AA]">Pending Fees</p>
                      <p className="tabular-nums mt-1 text-xl font-bold text-amber-300">
                        {memberStats.pendingFees}
                      </p>
                    </div>
                  </div>

                  {/* Toolbar: Search, Filter, Add Member Button */}
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                        <input
                          type="search"
                          placeholder="Search name, ID (TMG-101), or phone..."
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          className="block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] pl-9 pr-3 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(['All', 'Active', 'Due Soon', 'Expired'] as const).map(
                          (filter) => (
                            <button
                              key={filter}
                              type="button"
                              onClick={() => setMemberFilter(filter)}
                              className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors ${
                                memberFilter === filter
                                  ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA]'
                                  : 'border-[#27272E] bg-[#101013] text-[#A1A1AA] hover:text-[#FAFAFA]'
                              }`}
                            >
                              {filter}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAddMemberForm((prev) => !prev);
                        setAddMemberError('');
                        setAddMemberSuccess('');
                      }}
                      className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#E11D48] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{showAddMemberForm ? 'Close Form' : 'Add Member'}</span>
                    </button>
                  </div>

                  {/* Add Member Expandable Form */}
                  {showAddMemberForm && (
                    <form
                      onSubmit={handleAddMemberSubmit}
                      className="space-y-4 rounded-lg border border-[#3F3F46] bg-[#101013] p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-[#FAFAFA]">
                          Register New Gym Member
                        </h3>
                        {derivedPinPreview && (
                          <span className="tabular-nums text-xs text-[#A1A1AA]">
                            Auto Login PIN:{' '}
                            <strong className="text-[#FAFAFA]">
                              {derivedPinPreview}
                            </strong>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#D4D4D8]">
                            Member Name *
                          </label>
                          <input
                            type="text"
                            placeholder="Full name"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="mt-1 block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#D4D4D8]">
                            10-Digit Phone *
                          </label>
                          <input
                            type="tel"
                            inputMode="numeric"
                            placeholder="e.g. 9876543210"
                            value={newPhone}
                            onChange={(e) => setNewPhone(e.target.value)}
                            className="tabular-nums mt-1 block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#D4D4D8]">
                            Plan
                          </label>
                          <select
                            value={newPlan}
                            onChange={(e) =>
                              setNewPlan(e.target.value as MembershipPlanType)
                            }
                            className="mt-1 block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                          >
                            <option value="Monthly">Monthly (1 Month)</option>
                            <option value="Quarterly">Quarterly (3 Months)</option>
                            <option value="Yearly">Yearly (12 Months)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#D4D4D8]">
                            Start Date
                          </label>
                          <input
                            type="date"
                            value={newStartDate}
                            onChange={(e) => setNewStartDate(e.target.value)}
                            className="tabular-nums mt-1 block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#D4D4D8]">
                            Fee Status
                          </label>
                          <select
                            value={newFeeStatus}
                            onChange={(e) =>
                              setNewFeeStatus(e.target.value as FeeStatus)
                            }
                            className="mt-1 block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                          >
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#D4D4D8]">
                            Assigned Trainer
                          </label>
                          <input
                            type="text"
                            value={newTrainer}
                            onChange={(e) => setNewTrainer(e.target.value)}
                            className="mt-1 block min-h-[40px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none sm:text-sm"
                          />
                        </div>
                      </div>

                      {addMemberError && (
                        <p className="flex items-center gap-1.5 text-xs text-[#FDA4AF]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{addMemberError}</span>
                        </p>
                      )}
                      {addMemberSuccess && (
                        <p className="flex items-center gap-1.5 text-xs text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>{addMemberSuccess}</span>
                        </p>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddMemberForm(false)}
                          className="min-h-[38px] cursor-pointer rounded-md border border-[#27272E] px-3.5 text-xs font-medium text-[#A1A1AA] hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="min-h-[38px] cursor-pointer rounded-md bg-[#E11D48] px-4 text-xs font-semibold text-white hover:bg-[#BE123C]"
                        >
                          Save Member
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Member List */}
                  {filteredMembers.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#3F3F46] bg-[#101013] p-8 text-center text-xs text-[#A1A1AA]">
                      No members match your current search or filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredMembers.map((member) => {
                        const { remainingDays, status } = getMembershipStatus(
                          member.expiryDate
                        );
                        const isEditing = editingMemberId === member.id;
                        const isConfirmingDelete =
                          confirmDeleteMemberId === member.id;

                        return (
                          <div
                            key={member.id}
                            className="rounded-lg border border-[#27272E] bg-[#101013] p-4"
                          >
                            {isEditing && editDraft ? (
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <p className="tabular-nums text-xs font-semibold text-[#E11D48]">
                                    Editing {member.id}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditShowSplit((prev) => !prev)
                                    }
                                    className="cursor-pointer text-xs font-medium text-[#A1A1AA] underline hover:text-[#FAFAFA]"
                                  >
                                    {editShowSplit
                                      ? 'Hide Workout Split'
                                      : 'Edit Weekly Workout Split'}
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      Name
                                    </label>
                                    <input
                                      type="text"
                                      value={editDraft.name}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          name: e.target.value,
                                        })
                                      }
                                      className="mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      10-Digit Phone
                                    </label>
                                    <input
                                      type="tel"
                                      value={editDraft.phone}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          phone: e.target.value,
                                        })
                                      }
                                      className="tabular-nums mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      Plan
                                    </label>
                                    <select
                                      value={editDraft.plan}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          plan: e.target
                                            .value as MembershipPlanType,
                                        })
                                      }
                                      className="mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    >
                                      <option value="Monthly">Monthly</option>
                                      <option value="Quarterly">Quarterly</option>
                                      <option value="Yearly">Yearly</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      Trainer
                                    </label>
                                    <input
                                      type="text"
                                      value={editDraft.trainer}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          trainer: e.target.value,
                                        })
                                      }
                                      className="mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      Start Date
                                    </label>
                                    <input
                                      type="date"
                                      value={editDraft.startDate}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          startDate: e.target.value,
                                        })
                                      }
                                      className="tabular-nums mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      Expiry Date
                                    </label>
                                    <input
                                      type="date"
                                      value={editDraft.expiryDate}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          expiryDate: e.target.value,
                                        })
                                      }
                                      className="tabular-nums mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] text-[#A1A1AA]">
                                      Fee Status
                                    </label>
                                    <select
                                      value={editDraft.feeStatus}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          feeStatus: e.target
                                            .value as FeeStatus,
                                        })
                                      }
                                      className="mt-1 block min-h-[38px] w-full rounded border border-[#27272E] bg-[#0A0A0B] px-2.5 text-xs text-[#FAFAFA] focus:border-[#E11D48] focus:outline-none"
                                    >
                                      <option value="Paid">Paid</option>
                                      <option value="Pending">Pending</option>
                                    </select>
                                  </div>
                                </div>

                                {editShowSplit && (
                                  <div className="space-y-2 rounded-md border border-[#27272E] bg-[#0A0A0B] p-3">
                                    <p className="text-xs font-semibold text-[#FAFAFA]">
                                      Weekly Workout Split (Mon – Sun)
                                    </p>
                                    <div className="space-y-2">
                                      {editDraft.workoutSplit.map((dayItem, idx) => (
                                        <div
                                          key={dayItem.day}
                                          className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
                                        >
                                          <span className="text-xs font-semibold text-[#A1A1AA] sm:col-span-2">
                                            {dayItem.day}
                                          </span>
                                          <input
                                            type="text"
                                            value={dayItem.focus}
                                            onChange={(e) => {
                                              const nextSplit =
                                                editDraft.workoutSplit.map(
                                                  (d, i) =>
                                                    i === idx
                                                      ? {
                                                          ...d,
                                                          focus: e.target.value,
                                                        }
                                                      : d
                                                );
                                              setEditDraft({
                                                ...editDraft,
                                                workoutSplit: nextSplit,
                                              });
                                            }}
                                            placeholder="Muscle group / focus"
                                            className="min-h-[34px] rounded border border-[#27272E] bg-[#141417] px-2.5 text-xs text-[#FAFAFA] sm:col-span-4"
                                          />
                                          <input
                                            type="text"
                                            value={dayItem.notes}
                                            onChange={(e) => {
                                              const nextSplit =
                                                editDraft.workoutSplit.map(
                                                  (d, i) =>
                                                    i === idx
                                                      ? {
                                                          ...d,
                                                          notes: e.target.value,
                                                        }
                                                      : d
                                                );
                                              setEditDraft({
                                                ...editDraft,
                                                workoutSplit: nextSplit,
                                              });
                                            }}
                                            placeholder="Exercises / notes"
                                            className="min-h-[34px] rounded border border-[#27272E] bg-[#141417] px-2.5 text-xs text-[#FAFAFA] sm:col-span-6"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {editError && (
                                  <p className="text-xs text-[#FDA4AF]">
                                    {editError}
                                  </p>
                                )}

                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingMemberId(null);
                                      setEditDraft(null);
                                    }}
                                    className="min-h-[36px] cursor-pointer rounded border border-[#27272E] px-3 text-xs text-[#A1A1AA] hover:text-white"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => saveMemberEdit(member.id)}
                                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded bg-[#E11D48] px-3.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Save Changes</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                <div className="min-w-0 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                    <span className="tabular-nums text-xs font-bold text-[#E11D48]">
                                      {member.id}
                                    </span>
                                    <span className="text-sm font-semibold text-[#FAFAFA]">
                                      {member.name}
                                    </span>
                                    <span className="tabular-nums text-xs text-[#A1A1AA]">
                                      +91 {member.phone} · PIN{' '}
                                      {getMemberPin(member.phone)}
                                    </span>
                                  </div>

                                  <div className="tabular-nums flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]">
                                    <span>
                                      Plan:{' '}
                                      <strong className="text-[#E4E4E7]">
                                        {member.plan}
                                      </strong>
                                    </span>
                                    <span>
                                      {formatDisplayDate(member.startDate)} →{' '}
                                      {formatDisplayDate(member.expiryDate)}
                                    </span>
                                    <span>Trainer: {member.trainer}</span>

                                    {/* Explicit Status Indicator */}
                                    <span
                                      className={`inline-flex items-center gap-1 font-semibold ${
                                        status === 'Active'
                                          ? 'text-emerald-400'
                                          : status === 'Due Soon'
                                            ? 'text-amber-300'
                                            : 'text-[#FDA4AF]'
                                      }`}
                                    >
                                      {status === 'Active' && (
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                      )}
                                      {status === 'Due Soon' && (
                                        <AlertTriangle className="h-3.5 w-3.5" />
                                      )}
                                      {status === 'Expired' && (
                                        <XCircle className="h-3.5 w-3.5" />
                                      )}
                                      <span>
                                        {status} (
                                        {remainingDays >= 0
                                          ? `${remainingDays}d left`
                                          : `${Math.abs(remainingDays)}d ago`}
                                        )
                                      </span>
                                    </span>
                                  </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      store.toggleMemberFeeStatus(member.id)
                                    }
                                    title="Toggle Fee Status"
                                    className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 whitespace-nowrap rounded border px-2.5 text-xs font-semibold transition-colors ${
                                      member.feeStatus === 'Paid'
                                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                        : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                                    }`}
                                  >
                                    <span>Fee: {member.feeStatus}</span>
                                  </button>

                                  <div className="inline-flex overflow-hidden rounded border border-[#27272E] bg-[#141417]">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        store.renewMember(member.id, 1)
                                      }
                                      className="min-h-[34px] cursor-pointer px-2 text-[11px] font-medium text-[#E4E4E7] hover:bg-[#1B1B20] hover:text-[#E11D48]"
                                      title="Renew +1 Month & mark Paid"
                                    >
                                      +1m
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        store.renewMember(member.id, 3)
                                      }
                                      className="min-h-[34px] cursor-pointer border-x border-[#27272E] px-2 text-[11px] font-medium text-[#E4E4E7] hover:bg-[#1B1B20] hover:text-[#E11D48]"
                                      title="Renew +3 Months & mark Paid"
                                    >
                                      +3m
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        store.renewMember(member.id, 12)
                                      }
                                      className="min-h-[34px] cursor-pointer px-2 text-[11px] font-medium text-[#E4E4E7] hover:bg-[#1B1B20] hover:text-[#E11D48]"
                                      title="Renew +12 Months & mark Paid"
                                    >
                                      +12m
                                    </button>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => startEditingMember(member)}
                                    aria-label={`Edit ${member.name}`}
                                    className="inline-flex h-[34px] cursor-pointer items-center gap-1 rounded border border-[#27272E] bg-[#141417] px-2.5 text-xs text-[#D4D4D8] hover:border-[#71717A] hover:text-white"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                  </button>

                                  {isConfirmingDelete ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          store.deleteMember(member.id);
                                          setConfirmDeleteMemberId(null);
                                        }}
                                        className="min-h-[34px] cursor-pointer rounded bg-[#E11D48] px-2.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmDeleteMemberId(null)
                                        }
                                        className="min-h-[34px] cursor-pointer rounded border border-[#27272E] px-2 text-xs text-[#A1A1AA] hover:text-white"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteMemberId(member.id)
                                      }
                                      aria-label={`Delete ${member.name}`}
                                      className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded border border-[#27272E] bg-[#141417] text-[#A1A1AA] hover:border-[#E11D48] hover:text-[#FDA4AF]"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#A1A1AA]">
                      Every submission from the public Book Free Trial form is logged here automatically.
                    </p>
                    <span className="tabular-nums text-xs font-medium text-[#E4E4E7]">
                      {store.enquiries.length} Total Enquiries
                    </span>
                  </div>

                  {store.enquiries.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#3F3F46] bg-[#101013] p-8 text-center">
                      <p className="text-sm font-semibold text-[#FAFAFA]">
                        No Free Trial Enquiries Yet
                      </p>
                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        When visitors fill out the Book Free Trial form on the homepage, their name, phone, preferred time, and WhatsApp reply button appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {store.enquiries.map((enq) => {
                        const isConfirming = confirmDeleteEnquiryId === enq.id;
                        return (
                          <div
                            key={enq.id}
                            className="flex flex-col justify-between gap-4 rounded-lg border border-[#27272E] bg-[#101013] p-4 sm:flex-row sm:items-center"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                <span className="text-sm font-semibold text-[#FAFAFA]">
                                  {enq.name}
                                </span>
                                <span className="tabular-nums text-xs text-[#A1A1AA]">
                                  +91 {enq.phone}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    enq.status === 'New'
                                      ? 'text-[#E11D48]'
                                      : 'text-emerald-400'
                                  }`}
                                >
                                  · {enq.status}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]">
                                <span>Preferred: {enq.preferredTime}</span>
                                {enq.planInterest && (
                                  <span>Plan: {enq.planInterest}</span>
                                )}
                                <span className="tabular-nums text-[#71717A]">
                                  {formatDateTime(enq.createdAt)}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={buildEnquiryReplyUrl(
                                  enq.phone,
                                  enq.name,
                                  enq.preferredTime
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#E11D48] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C]"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>Reply on WhatsApp</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => store.toggleEnquiryStatus(enq.id)}
                                className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-md border border-[#3F3F46] bg-[#141417] px-3 text-xs font-medium text-[#E4E4E7] hover:border-[#71717A]"
                              >
                                {enq.status === 'New'
                                  ? 'Mark Contacted'
                                  : 'Mark New'}
                              </button>

                              {isConfirming ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      store.deleteEnquiry(enq.id);
                                      setConfirmDeleteEnquiryId(null);
                                    }}
                                    className="min-h-[36px] cursor-pointer rounded bg-[#E11D48] px-2.5 text-xs font-semibold text-white"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteEnquiryId(null)
                                    }
                                    className="min-h-[36px] cursor-pointer rounded border border-[#27272E] px-2 text-xs text-[#A1A1AA]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteEnquiryId(enq.id)
                                  }
                                  aria-label={`Delete enquiry from ${enq.name}`}
                                  className="inline-flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-md border border-[#27272E] bg-[#141417] text-[#A1A1AA] hover:border-[#E11D48] hover:text-[#FDA4AF]"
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
              )}

              {/* TAB 3: FEEDBACK & REVIEWS */}
              {activeTab === 'reviews' && (
                <div className="space-y-5">
                  {/* Moderation Control Bar */}
                  <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#27272E] bg-[#101013] p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold text-[#FAFAFA]">
                        Review Publishing Mode
                      </p>
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {store.requireReviewApproval
                          ? 'New reviews wait in Pending until you approve them.'
                          : 'New reviews appear live immediately (you can still hide or delete any review).'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={store.requireReviewApproval}
                      onClick={() =>
                        store.setRequireReviewApproval(
                          !store.requireReviewApproval
                        )
                      }
                      className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 text-xs font-semibold transition-colors ${
                        store.requireReviewApproval
                          ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA]'
                          : 'border-[#3F3F46] bg-[#141417] text-[#D4D4D8]'
                      }`}
                    >
                      <span>
                        Require Approval:{' '}
                        {store.requireReviewApproval ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>

                  {/* Filter Buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'pending', label: 'Pending' },
                        { id: 'approved', label: 'Approved' },
                        { id: 'hidden', label: 'Hidden' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setReviewFilter(item.id)}
                        className={`min-h-[34px] cursor-pointer rounded-md border px-3 text-xs font-medium transition-colors ${
                          reviewFilter === item.id
                            ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FAFAFA]'
                            : 'border-[#27272E] bg-[#101013] text-[#A1A1AA] hover:text-[#FAFAFA]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {filteredReviews.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#3F3F46] bg-[#101013] p-8 text-center text-xs text-[#A1A1AA]">
                      No member reviews in this category yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredReviews.map((review) => {
                        const isConfirming =
                          confirmDeleteReviewId === review.id;
                        return (
                          <div
                            key={review.id}
                            className="flex flex-col justify-between gap-4 rounded-lg border border-[#27272E] bg-[#101013] p-4 sm:flex-row sm:items-start"
                          >
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                <span className="text-sm font-semibold text-[#FAFAFA]">
                                  {review.name}
                                </span>
                                <span className="tabular-nums inline-flex items-center gap-1 text-xs font-semibold text-[#E11D48]">
                                  <Star className="h-3.5 w-3.5 fill-[#E11D48]" />
                                  {review.rating}/5
                                </span>
                                <span className="text-xs text-[#A1A1AA]">
                                  · {review.goal}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold uppercase ${
                                    review.status === 'approved'
                                      ? 'text-emerald-400'
                                      : review.status === 'pending'
                                        ? 'text-amber-300'
                                        : 'text-[#71717A]'
                                  }`}
                                >
                                  · {review.status}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-[#D4D4D8] sm:text-sm">
                                “{review.message}”
                              </p>
                              <p className="tabular-nums text-[11px] text-[#71717A]">
                                Submitted {formatDateTime(review.createdAt)}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                              {review.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    store.updateReviewStatus(
                                      review.id,
                                      'approved'
                                    )
                                  }
                                  className="min-h-[34px] cursor-pointer rounded border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                                >
                                  Approve
                                </button>
                              )}
                              {review.status !== 'hidden' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    store.updateReviewStatus(
                                      review.id,
                                      'hidden'
                                    )
                                  }
                                  className="min-h-[34px] cursor-pointer rounded border border-[#3F3F46] bg-[#141417] px-3 text-xs font-medium text-[#D4D4D8] hover:border-[#71717A]"
                                >
                                  Hide
                                </button>
                              )}

                              {isConfirming ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      store.deleteReview(review.id);
                                      setConfirmDeleteReviewId(null);
                                    }}
                                    className="min-h-[34px] cursor-pointer rounded bg-[#E11D48] px-2.5 text-xs font-semibold text-white"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteReviewId(null)
                                    }
                                    className="min-h-[34px] cursor-pointer rounded border border-[#27272E] px-2 text-xs text-[#A1A1AA]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteReviewId(review.id)
                                  }
                                  aria-label={`Delete review by ${review.name}`}
                                  className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded border border-[#27272E] bg-[#141417] text-[#A1A1AA] hover:border-[#E11D48] hover:text-[#FDA4AF]"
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
              )}

              {/* ============================================================
                  TAB 4: MONTHLY STRENGTH LEADERBOARD
              ============================================================ */}
              {activeTab === 'leaderboard' && (
                <AdminLeaderboardTab store={store} />
              )}
            </div>
          </>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
