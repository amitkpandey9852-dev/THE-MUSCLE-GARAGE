import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Dumbbell,
  LogOut,
  MessageCircle,
  Sparkles,
  UserCheck,
  Utensils,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { gymConfig } from '../config/gymConfig';
import { buildWhatsAppUrl } from '../utils/enquiry';
import {
  findMatchingMember,
  formatDisplayDate,
  getMembershipStatus,
  type GymMember,
  type GymStore,
} from '../utils/gymStore';
import { VipMemberPassCard } from './VipMemberPassCard';

interface MemberPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: GymMember[];
  authenticateMember: GymStore['authenticateMember'];
  refreshFromSupabase: GymStore['refreshFromSupabase'];
  onOpenDietCoach: (memberName: string) => void;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Member Login & Dashboard Modal.
 * Authenticates members via Member ID (e.g., TMG-101) or 10-digit phone number
 * plus their 4-digit PIN (last 4 digits of registered phone number).
 */
export function MemberPortalModal({
  isOpen,
  onClose,
  members,
  authenticateMember,
  refreshFromSupabase,
  onOpenDietCoach,
}: MemberPortalModalProps) {
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [loggedInMemberId, setLoggedInMemberId] = useState<string | null>(null);

  // Look up member live from store so admin edits/renewals appear immediately
  const activeMember = loggedInMemberId
    ? members.find((m) => m.id === loggedInMemberId) ?? null
    : null;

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

  const todayName = WEEKDAY_NAMES[new Date().getDay()];

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');

    if (!identifier.trim()) {
      setLoginError('Enter your Member ID (e.g., TMG-101) or 10-digit phone number.');
      return;
    }
    const cleanPin = pin.replace(/\D/g, '');
    if (cleanPin.length !== 4) {
      setLoginError('Enter your 4-digit PIN (last 4 digits of your registered phone).');
      return;
    }

    let found = authenticateMember(identifier, cleanPin);
    if (!found) {
      setIsChecking(true);
      const { members: freshMembers } = await refreshFromSupabase();
      found = findMatchingMember(freshMembers, identifier, cleanPin);
      setIsChecking(false);
    }

    if (!found) {
      setLoginError(
        'No matching member found. Check your Member ID / phone number and 4-digit PIN.'
      );
      return;
    }

    setLoggedInMemberId(found.id);
    setLoginError('');
  };

  const handleUseDemo = async () => {
    const demoId = gymConfig.portal.demoLoginHint.memberId;
    const demoPin = gymConfig.portal.demoLoginHint.pin;
    setIdentifier(demoId);
    setPin(demoPin);
    setLoginError('');
    let found = authenticateMember(demoId, demoPin);
    if (!found) {
      setIsChecking(true);
      const { members: freshMembers } = await refreshFromSupabase();
      found = findMatchingMember(freshMembers, demoId, demoPin);
      setIsChecking(false);
    }
    if (found) {
      setLoggedInMemberId(found.id);
    }
  };

  const handleSignOut = () => {
    setLoggedInMemberId(null);
    setIdentifier('');
    setPin('');
    setLoginError('');
  };

  const renderDashboard = (member: GymMember) => {
    const { remainingDays, status } = getMembershipStatus(member.expiryDate);

    const statusConfig =
      status === 'Active'
        ? {
            icon: CheckCircle2,
            borderClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
            text: `Active · ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'} left`,
          }
        : status === 'Due Soon'
          ? {
              icon: AlertTriangle,
              borderClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
              text:
                remainingDays === 0
                  ? 'Due Soon · Expires today'
                  : `Due Soon · ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'} left`,
            }
          : {
              icon: XCircle,
              borderClass: 'border-[#E11D48]/50 bg-[#E11D48]/10 text-[#FDA4AF]',
              text: `Expired · ${Math.abs(remainingDays)} ${Math.abs(remainingDays) === 1 ? 'day' : 'days'} ago`,
            };

    const StatusIcon = statusConfig.icon;

    const renewMessage = [
      `Hi ${gymConfig.identity.name}, I would like to renew my membership.`,
      `Member Name: ${member.name}`,
      `Member ID: ${member.id}`,
      `Current Plan: ${member.plan}`,
      `Expiry Date: ${formatDisplayDate(member.expiryDate)}`,
      `Fee Status: ${member.feeStatus}`,
    ].join('\n');

    const renewWhatsAppUrl = buildWhatsAppUrl(renewMessage);

    return (
      <div className="flex flex-col">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[#27272E] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E11D48]">
              Member Portal
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display truncate text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-3xl">
                {member.name}
              </h2>
              <span className="tabular-nums text-xs font-semibold text-[#A1A1AA]">
                ID: {member.id}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#3F3F46] bg-[#1B1B20] px-3 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#71717A]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close member portal"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#3F3F46] bg-[#1B1B20] text-[#FAFAFA] hover:border-[#E11D48]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="max-h-[78vh] space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Digital VIP Member ID Card */}
          <VipMemberPassCard member={member} />

          {/* Status Countdown + One-Click Renewal */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#08080B] p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <p className="text-xs font-medium text-[#A1A1AA]">
                Membership Status
              </p>
              <div
                className={`tabular-nums mt-2 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold ${statusConfig.borderClass}`}
              >
                <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusConfig.text}</span>
              </div>
            </div>

            <a
              href={renewWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#E11D48] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Renew via WhatsApp</span>
            </a>
          </div>

          {/* Core Membership Details Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-[#27272E] bg-[#101013] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                <Dumbbell className="h-3.5 w-3.5 text-[#E11D48]" />
                <span>Active Plan</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#FAFAFA]">
                {member.plan}
              </p>
            </div>

            <div className="rounded-md border border-[#27272E] bg-[#101013] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                <Calendar className="h-3.5 w-3.5 text-[#E11D48]" />
                <span>Start Date</span>
              </div>
              <p className="tabular-nums mt-1.5 text-sm font-semibold text-[#FAFAFA]">
                {formatDisplayDate(member.startDate)}
              </p>
            </div>

            <div className="rounded-md border border-[#27272E] bg-[#101013] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                <Clock className="h-3.5 w-3.5 text-[#E11D48]" />
                <span>Expiry Date</span>
              </div>
              <p className="tabular-nums mt-1.5 text-sm font-semibold text-[#FAFAFA]">
                {formatDisplayDate(member.expiryDate)}
              </p>
            </div>

            <div className="rounded-md border border-[#27272E] bg-[#101013] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                <CreditCard className="h-3.5 w-3.5 text-[#E11D48]" />
                <span>Fee Status</span>
              </div>
              <p
                className={`mt-1.5 flex items-center gap-1.5 text-sm font-semibold ${
                  member.feeStatus === 'Paid'
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {member.feeStatus === 'Paid' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{member.feeStatus}</span>
              </p>
            </div>

            <div className="rounded-md border border-[#27272E] bg-[#101013] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                <UserCheck className="h-3.5 w-3.5 text-[#E11D48]" />
                <span>Assigned Trainer</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[#FAFAFA]">
                {member.trainer}
              </p>
            </div>

            <div className="rounded-md border border-[#27272E] bg-[#101013] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1AA]">
                <span>Registered Phone</span>
              </div>
              <p className="tabular-nums mt-1.5 text-sm font-semibold text-[#FAFAFA]">
                +91 {member.phone}
              </p>
            </div>
          </div>

          {/* AI Diet & Fitness Coach Quick-Launch Card */}
          <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#3F3F46] bg-[#101013] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E11D48]/40 bg-[#E11D48]/15 text-[#E11D48]">
                <Utensils className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E11D48]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>AI Nutrition Assistant</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-[#FAFAFA]">
                  Get Your Personalized Veg / Non-Veg Gym Diet Plan
                </p>
                <p className="mt-0.5 text-xs text-[#A1A1AA]">
                  Build a 7-meal Indian diet plan matched to your budget &amp; training split — in English or Hinglish.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDietCoach(member.name);
              }}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#E11D48] bg-[#E11D48]/15 px-4 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#E11D48]"
            >
              <span>Open AI Diet Coach</span>
            </button>
          </div>

          {/* Weekly Workout Split (Mon-Sun) */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-bold tracking-tight text-[#FAFAFA]">
                Weekly Workout Split (Mon – Sun)
              </h3>
              <span className="text-xs text-[#A1A1AA]">
                Guided by {member.trainer}
              </span>
            </div>

            <div className="mt-3 divide-y divide-[#27272E] overflow-hidden rounded-lg border border-[#27272E] bg-[#101013]">
              {member.workoutSplit.map((item) => {
                const isToday =
                  item.day.toLowerCase() === todayName.toLowerCase();
                return (
                  <div
                    key={item.day}
                    className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                      isToday ? 'bg-[#1B1B20]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 sm:w-36 sm:shrink-0">
                      <span
                        className={`text-xs font-semibold ${
                          isToday ? 'text-[#E11D48]' : 'text-[#FAFAFA]'
                        }`}
                      >
                        {item.day}
                      </span>
                      {isToday && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E11D48]">
                          · Today
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#FAFAFA] sm:text-sm">
                        {item.focus}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {item.notes}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="member-portal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Member Login Portal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/85 p-4 backdrop-blur-md"
        >
          <motion.div
            key="member-portal-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className={`relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0C10]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_72px_rgba(0,0,0,0.85)] backdrop-blur-xl will-change-transform ${
              activeMember ? 'max-w-3xl' : 'max-w-md'
            }`}
          >
        {activeMember ? (
          renderDashboard(activeMember)
        ) : (
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div>
                <p className="eyebrow-label text-[10px]">
                  {gymConfig.identity.name}
                </p>
                <h2 className="font-display heading-metallic mt-0.5 text-3xl tracking-tight">
                  Member Login
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close member login"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FAFAFA] hover:border-[#E11D48]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleLoginSubmit}
              noValidate
              className="space-y-4 p-5 sm:p-6"
            >
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Sign in with your Member ID (e.g.{' '}
                <span className="tabular-nums font-medium text-[#E4E4E7]">
                  {gymConfig.portal.demoLoginHint.memberId}
                </span>
                ) or 10-digit registered phone number and your 4-digit PIN (last 4 digits of your phone).
              </p>

              <div>
                <label
                  htmlFor="member-login-id"
                  className="block text-xs font-semibold text-[#D4D4D8]"
                >
                  Member ID or Phone Number
                </label>
                <input
                  id="member-login-id"
                  type="text"
                  autoComplete="username"
                  placeholder="TMG-101 or 10-digit phone"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  className="tabular-nums mt-1.5 block min-h-[44px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3.5 py-2 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="member-login-pin"
                  className="block text-xs font-semibold text-[#D4D4D8]"
                >
                  4-Digit PIN
                </label>
                <input
                  id="member-login-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="current-password"
                  placeholder="Last 4 digits of phone"
                  value={pin}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setPin(digitsOnly);
                    if (loginError) setLoginError('');
                  }}
                  className="tabular-nums mt-1.5 block min-h-[44px] w-full rounded-md border border-[#27272E] bg-[#0A0A0B] px-3.5 py-2 text-sm tracking-widest text-[#FAFAFA] placeholder-[#52525B] placeholder:tracking-normal focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              {loginError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#E11D48]/40 bg-[#E11D48]/10 px-3 py-2.5 text-xs text-[#FDA4AF]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={isChecking}
                className="btn-crimson-shimmer flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isChecking ? 'Verifying Member...' : 'Access Member Dashboard'}
              </button>

              {/* Demo login hint */}
              <div className="flex items-center justify-between gap-3 rounded-md border border-[#27272E] bg-[#101013] px-3.5 py-2.5 text-xs">
                <div className="tabular-nums text-[#A1A1AA]">
                  <span className="font-semibold text-[#E4E4E7]">Demo:</span>{' '}
                  ID {gymConfig.portal.demoLoginHint.memberId} · PIN{' '}
                  {gymConfig.portal.demoLoginHint.pin}
                </div>
                <button
                  type="button"
                  onClick={handleUseDemo}
                  className="shrink-0 cursor-pointer whitespace-nowrap font-semibold text-[#E11D48] hover:underline"
                >
                  Try Demo
                </button>
              </div>
            </form>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
