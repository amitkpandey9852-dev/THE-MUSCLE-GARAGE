import { useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';

interface NavbarProps {
  onBookTrialClick: () => void;
  onMemberLoginClick: () => void;
}

/**
 * Top navigation bar following a clean three-zone layout:
 * Brand wordmark — single-line navigation links — subtle Member Login + Book Free Trial CTA.
 * Collapses cleanly into a mobile navigation drawer on small screens.
 */
export function Navbar({
  onBookTrialClick,
  onMemberLoginClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleMobileTrialClick = () => {
    setMobileOpen(false);
    onBookTrialClick();
  };

  const handleMobileMemberLoginClick = () => {
    setMobileOpen(false);
    onMemberLoginClick();
  };

  return (
    <header className="sticky top-0 z-40 h-14 w-full border-b border-[#27272E] bg-[#0A0A0B]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Brand logo & single-line wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          {!logoError && gymConfig.identity.logoUrl && (
            <img
              src={gymConfig.identity.logoUrl}
              alt={gymConfig.identity.logoAlt}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-9 w-9 shrink-0 rounded-full bg-black object-cover ring-1 ring-[#27272E] transition-transform duration-150 group-hover:scale-105 sm:h-10 sm:w-10"
            />
          )}
          <span className="font-display text-xl font-bold tracking-wide text-[#FAFAFA] transition-colors group-hover:text-[#E11D48] sm:text-2xl">
            {gymConfig.identity.name}
          </span>
        </a>

        {/* Zone 2: Concise single-line desktop links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:gap-7 md:flex"
        >
          {gymConfig.navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Subtle Member Login + single primary CTA + mobile drawer toggle */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onMemberLoginClick}
            className="hidden min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#27272E] bg-[#141417] px-3 py-2 text-xs font-medium text-[#D4D4D8] transition-colors duration-150 hover:border-[#3F3F46] hover:text-[#FAFAFA] sm:inline-flex"
          >
            <User className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span>Member Login</span>
          </button>

          <button
            type="button"
            onClick={onBookTrialClick}
            className="hidden min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-md bg-[#E11D48] px-4 py-2 text-xs font-semibold tracking-wide text-white transition-colors duration-150 hover:bg-[#BE123C] sm:inline-flex sm:items-center sm:justify-center"
          >
            Book Free Trial
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#27272E] bg-[#141417] text-[#FAFAFA] transition-colors hover:border-[#3F3F46] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-b border-[#27272E] bg-[#0A0A0B] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {gymConfig.navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-[#1E1E24] text-base font-medium text-[#E4E4E7] transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleMobileMemberLoginClick}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#3F3F46] bg-[#141417] px-5 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:border-[#71717A]"
            >
              <User className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
              <span>Member Login</span>
            </button>
            <button
              type="button"
              onClick={handleMobileTrialClick}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md bg-[#E11D48] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BE123C]"
            >
              Book Free Trial
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
