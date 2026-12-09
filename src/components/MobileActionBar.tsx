import { CalendarCheck, MessageCircle, Phone } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';
import { buildWhatsAppUrl } from '../utils/enquiry';

interface MobileActionBarProps {
  onBookTrialClick: () => void;
}

/**
 * Compact 48px mobile-only fixed bottom bar giving thumb-friendly one-tap access
 * to Call, WhatsApp, and Book Free Trial while staying under the 15% viewport sticky cap.
 */
export function MobileActionBar({ onBookTrialClick }: MobileActionBarProps) {
  const whatsappUrl = buildWhatsAppUrl(gymConfig.contact.whatsappDefaultMessage);

  return (
    <div
      aria-label="Quick contact actions"
      className="fixed inset-x-0 bottom-0 z-40 grid h-12 grid-cols-3 border-t border-white/[0.08] bg-[#050507]/90 backdrop-blur-xl md:hidden"
    >
      <a
        href={gymConfig.contact.phoneHref}
        className="flex items-center justify-center gap-1.5 border-r border-white/[0.07] text-xs font-semibold text-[#E4E4E7] active:bg-white/[0.06]"
      >
        <Phone className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
        <span>Call</span>
      </a>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 border-r border-white/[0.07] text-xs font-semibold text-[#E4E4E7] active:bg-white/[0.06]"
      >
        <MessageCircle className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      <button
        type="button"
        onClick={onBookTrialClick}
        className="btn-crimson-shimmer flex cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-white"
      >
        <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Free Trial</span>
      </button>
    </div>
  );
}
