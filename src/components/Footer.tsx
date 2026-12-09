import { useState } from 'react';
import { Instagram, Lock } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';

interface FooterProps {
  onAdminLoginClick: () => void;
}

/**
 * Quiet, uncluttered footer mirroring core site links, exact gym contact details,
 * Instagram profile link, and a small Admin Login link for gym management.
 * Adds bottom padding on mobile so the compact fixed action bar never covers text.
 */
export function Footer({ onAdminLoginClick }: FooterProps) {
  const [logoError, setLogoError] = useState(false);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.07] bg-[#050507] pb-36 pt-14 md:pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="flex items-start gap-4">
            {!logoError && gymConfig.identity.logoUrl && (
              <img
                src={gymConfig.identity.logoUrl}
                alt={gymConfig.identity.logoAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-14 w-14 shrink-0 rounded-full bg-black object-cover ring-1 ring-white/15"
              />
            )}
            <div>
              <a
                href="#top"
                className="font-display heading-metallic text-3xl tracking-tight"
              >
                {gymConfig.identity.name}
              </a>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#A1A1AA]">
                {gymConfig.identity.fullAddress}
              </p>
              <p className="tabular-nums mt-1.5 text-xs text-[#A1A1AA]">
                Phone / WhatsApp:{' '}
                <a
                  href={gymConfig.contact.phoneHref}
                  className="font-medium text-[#FAFAFA] hover:text-[#E11D48]"
                >
                  +91 {gymConfig.contact.phoneDisplay}
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#A1A1AA]"
            >
              {gymConfig.navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap transition-colors hover:text-[#FAFAFA]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#feedback"
                className="whitespace-nowrap transition-colors hover:text-[#FAFAFA]"
              >
                Reviews
              </a>
            </nav>

            <a
              href={gymConfig.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-[#FAFAFA] transition-all hover:border-[#E11D48]/60 hover:bg-white/[0.08] active:scale-[0.985]"
            >
              <Instagram className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
              <span>Follow on Instagram</span>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/[0.07] pt-6 text-xs text-[#71717A] sm:flex-row sm:items-center">
          <p>
            © {year} {gymConfig.identity.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="tabular-nums">
              Hours: {gymConfig.timings[0].shortHours} &amp;{' '}
              {gymConfig.timings[1].shortHours}
            </p>
            <button
              type="button"
              onClick={onAdminLoginClick}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#71717A] transition-colors hover:text-[#FAFAFA]"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
