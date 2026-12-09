import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Crown,
  Download,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import {
  formatDisplayDate,
  getMembershipStatus,
  type GymMember,
} from '../utils/gymStore';
import { HolographicTiltCard } from './MotionPrimitives';

interface VipMemberPassCardProps {
  member: GymMember;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Generates a high-DPI 1080x640 PNG of the metallic VIP Member Pass
 * using Canvas 2D so members can save or share their pass offline with zero dependencies.
 */
async function downloadVipPassPng(member: GymMember): Promise<void> {
  const { remainingDays, status } = getMembershipStatus(member.expiryDate);
  const width = 1080;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Outer obsidian metallic card surface
  drawRoundedRect(ctx, 0, 0, width, height, 36);
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#16161D');
  bgGrad.addColorStop(0.52, '#0A0A0F');
  bgGrad.addColorStop(1, '#1C0911');
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Ambient crimson & subtle gold radial glow
  const crimsonGlow = ctx.createRadialGradient(
    width * 0.86,
    height * 0.16,
    10,
    width * 0.86,
    height * 0.16,
    420
  );
  crimsonGlow.addColorStop(0, 'rgba(225, 29, 72, 0.28)');
  crimsonGlow.addColorStop(1, 'rgba(225, 29, 72, 0)');
  ctx.fillStyle = crimsonGlow;
  ctx.fillRect(0, 0, width, height);

  const goldGlow = ctx.createRadialGradient(
    width * 0.14,
    height * 0.88,
    10,
    width * 0.14,
    height * 0.88,
    360
  );
  goldGlow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
  goldGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, width, height);

  // Diagonal metallic sheen ribbon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(width * 0.56, 0);
  ctx.lineTo(width * 0.72, 0);
  ctx.lineTo(width * 0.42, height);
  ctx.lineTo(width * 0.26, height);
  ctx.closePath();
  const sheenGrad = ctx.createLinearGradient(0, 0, width, height);
  sheenGrad.addColorStop(0, 'rgba(255,255,255,0.035)');
  sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.012)');
  sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenGrad;
  ctx.fill();
  ctx.restore();

  // Top crimson-gold accent hairline
  const accentGrad = ctx.createLinearGradient(44, 0, width - 44, 0);
  accentGrad.addColorStop(0, 'rgba(225, 29, 72, 0.15)');
  accentGrad.addColorStop(0.35, '#E11D48');
  accentGrad.addColorStop(0.7, '#F59E0B');
  accentGrad.addColorStop(1, 'rgba(245, 158, 11, 0.15)');
  ctx.fillStyle = accentGrad;
  ctx.fillRect(44, 0, width - 88, 5);

  // Outer card border
  drawRoundedRect(ctx, 2, 2, width - 4, height - 4, 34);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header text
  ctx.fillStyle = '#E11D48';
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('THE MUSCLE GARAGE  ·  VIP MEMBER PASS', 64, 86);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RajaBazar, Surajgarha · Lakhisarai, Bihar', 64, 118);

  // Status badge pill (top right)
  const badgeText =
    status === 'Active'
      ? `ACTIVE · ${remainingDays}D LEFT`
      : status === 'Due Soon'
        ? remainingDays === 0
          ? 'DUE TODAY'
          : `DUE SOON · ${remainingDays}D`
        : 'EXPIRED';

  const badgeColors =
    status === 'Active'
      ? { bg: 'rgba(16, 185, 129, 0.16)', border: 'rgba(16, 185, 129, 0.55)', fg: '#6EE7B7' }
      : status === 'Due Soon'
        ? { bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.55)', fg: '#FCD34D' }
        : { bg: 'rgba(225, 29, 72, 0.18)', border: 'rgba(225, 29, 72, 0.6)', fg: '#FDA4AF' };

  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = badgeMetrics.width + 54;
  const badgeH = 48;
  const badgeX = width - 64 - badgeW;
  const badgeY = 58;

  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 24);
  ctx.fillStyle = badgeColors.bg;
  ctx.fill();
  ctx.strokeStyle = badgeColors.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = badgeColors.fg;
  ctx.fillText(badgeText, badgeX + 27, badgeY + 31);

  // Metallic club chip
  drawRoundedRect(ctx, 64, 178, 78, 54, 10);
  const chipGrad = ctx.createLinearGradient(64, 178, 142, 232);
  chipGrad.addColorStop(0, '#FDE68A');
  chipGrad.addColorStop(0.5, '#D97706');
  chipGrad.addColorStop(1, '#92400E');
  ctx.fillStyle = chipGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Member ID next to chip
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MEMBER ID', 166, 196);
  ctx.fillStyle = '#FAFAFA';
  ctx.font = '700 30px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(member.id, 166, 230);

  // Member Name (Hero display)
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MEMBER NAME', 64, 294);

  const nameGrad = ctx.createLinearGradient(64, 300, 64, 382);
  nameGrad.addColorStop(0, '#FFFFFF');
  nameGrad.addColorStop(1, '#C4C4CC');
  ctx.fillStyle = nameGrad;
  ctx.font = '700 66px "Bebas Neue", Impact, "Plus Jakarta Sans", sans-serif';
  ctx.fillText(member.name.toUpperCase().slice(0, 28), 64, 366);

  // Hairline divider
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fillRect(64, 422, width - 128, 1.5);

  // Bottom 3 metadata columns
  const cols = [
    { label: 'PLAN TIER', value: `${member.plan} Pass` },
    { label: 'VALID UNTIL', value: formatDisplayDate(member.expiryDate) },
    { label: 'FLOOR COACH', value: member.trainer || gymConfig.portal.defaultTrainer },
  ];
  cols.forEach((col, idx) => {
    const x = 64 + idx * 320;
    ctx.fillStyle = '#71717A';
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(col.label, x, 468);
    ctx.fillStyle = '#FAFAFA';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(col.value, x, 508);
  });

  // Footer verification strip
  ctx.fillStyle = '#71717A';
  ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `VERIFIED DIGITAL PASS  ·  HOURS: 5 AM – 11 AM & 4 PM – 10 PM  ·  HELPLINE: +91 ${gymConfig.contact.phoneDisplay}`,
    64,
    586
  );

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${member.id.replace(/[^a-zA-Z0-9-_]/g, '')}-VIP-Pass.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Luxury metallic Digital VIP Member ID Card displayed inside the Member Dashboard.
 * Screenshot-ready and supports one-click high-DPI PNG download.
 */
export function VipMemberPassCard({ member }: VipMemberPassCardProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const { remainingDays, status } = getMembershipStatus(member.expiryDate);

  const statusBadge =
    status === 'Active'
      ? {
          icon: CheckCircle2,
          classes:
            'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
          label: `Active · ${remainingDays}d left`,
        }
      : status === 'Due Soon'
        ? {
            icon: AlertTriangle,
            classes: 'border-amber-400/45 bg-amber-500/15 text-amber-300',
            label:
              remainingDays === 0
                ? 'Due Today'
                : `Due Soon · ${remainingDays}d`,
          }
        : {
            icon: XCircle,
            classes: 'border-[#E11D48]/50 bg-[#E11D48]/20 text-[#FDA4AF]',
            label: 'Expired',
          };

  const StatusIcon = statusBadge.icon;

  const handleDownload = async () => {
    await downloadVipPassPng(member);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <div className="space-y-3">
      {/* 3D Holographic Metallic VIP Pass Surface */}
      <HolographicTiltCard glareTone="gold" maxTilt={8}>
        <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-[linear-gradient(135deg,#181820_0%,#0B0B10_52%,#1D0A12_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_50px_rgba(0,0,0,0.65)] sm:p-6">
        {/* Top illuminated crimson-gold edge bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#E11D48] to-amber-400/80"
        />

        {/* Ambient glow + diagonal sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.28),transparent_70%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.14),transparent_70%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-28 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
        />

        {/* Header Row */}
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {!logoFailed && gymConfig.identity.logoUrl ? (
              <img
                src={gymConfig.identity.logoUrl}
                alt={gymConfig.identity.logoAlt}
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-10 w-10 shrink-0 rounded-full bg-black object-cover ring-1 ring-[#E11D48]/60"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E11D48]/40 bg-[#E11D48]/15 text-[#E11D48]">
                <Crown className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48] sm:text-[11px]">
                <Crown className="h-3 w-3 text-amber-300" aria-hidden="true" />
                <span>THE MUSCLE GARAGE – VIP MEMBER PASS</span>
              </p>
              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                RajaBazar, Surajgarha · Official Club Access
              </p>
            </div>
          </div>

          <span
            className={`tabular-nums inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${statusBadge.classes}`}
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{statusBadge.label}</span>
          </span>
        </div>

        {/* Center Metallic Chip + Member Name & ID */}
        <div className="relative mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#71717A]">
              Member Name
            </p>
            <h3 className="font-display heading-metallic mt-0.5 text-3xl leading-none tracking-wide sm:text-4xl">
              {member.name}
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {/* Subtle Gold Metallic Club Chip */}
            <div
              aria-hidden="true"
              className="hidden h-8 w-11 rounded-md border border-amber-200/40 bg-gradient-to-br from-amber-200 via-amber-500 to-amber-800 opacity-90 shadow-inner sm:block"
            />
            <div className="sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#71717A]">
                Member ID
              </p>
              <p className="tabular-nums mt-0.5 font-mono text-base font-bold tracking-wider text-[#FAFAFA]">
                {member.id}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Metadata Row */}
        <div className="relative mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
              Plan Tier
            </p>
            <p className="mt-1 text-xs font-semibold text-[#FAFAFA] sm:text-sm">
              {member.plan} Pass
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
              Expiry Date
            </p>
            <p className="tabular-nums mt-1 text-xs font-semibold text-[#FAFAFA] sm:text-sm">
              {formatDisplayDate(member.expiryDate)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
              Fee Status
            </p>
            <p
              className={`mt-1 text-xs font-semibold sm:text-sm ${
                member.feeStatus === 'Paid'
                  ? 'text-emerald-300'
                  : 'text-amber-300'
              }`}
            >
              {member.feeStatus}
            </p>
          </div>
        </div>
      </div>
      </HolographicTiltCard>

      {/* Download & Screenshot-Ready Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
          <span>Show this digital pass at the desk or save it to your phone</span>
          <span className="hidden items-center gap-1 text-[#71717A] sm:inline-flex">
            · <Camera className="h-3 w-3" aria-hidden="true" /> Screenshot-ready
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleDownload()}
          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.05] px-3.5 text-xs font-semibold text-[#FAFAFA] transition-all hover:border-[#E11D48]/60 hover:bg-white/[0.1] active:scale-[0.985]"
        >
          {downloaded ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Pass Saved (PNG)</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
              <span>Download VIP Pass</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
