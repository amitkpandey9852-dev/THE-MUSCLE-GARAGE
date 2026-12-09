import { useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { gymConfig } from '../config/gymConfig';

interface NavbarProps {
  onBookTrialClick: () => void;
  onMemberLoginClick: () => void;
}

/**
 * Sleek sticky frosted-glass pill navbar (`backdrop-blur-xl bg-black/60 border-white/10`)
 * that subtly compacts on scroll while keeping brand, single-line links, and primary
 * actions razor-sharp.
 */
export function Navbar({
  onBookTrialClick,
  onMemberLoginClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <header
      className={`sticky top-0 z-40 w-full px-3 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 ${
        scrolled ? 'pt-2.5' : 'pt-4'
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 rounded-full border border-white/10 bg-black/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_14px_38px_rgba(0,0,0,0.62)] backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'h-12 max-w-5xl px-3.5 sm:px-5'
            : 'h-14 max-w-6xl px-4 sm:px-6'
        }`}
      >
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
              className={`shrink-0 rounded-full bg-black object-cover ring-1 ring-white/15 transition-all duration-300 group-hover:scale-105 group-hover:ring-[#E11D48]/70 ${
                scrolled ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
              }`}
            />
          )}
          <span
            className={`font-display tracking-[0.06em] text-[#FAFAFA] transition-all duration-300 group-hover:text-[#E11D48] ${
              scrolled ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[1.65rem]'
            }`}
          >
            {gymConfig.identity.name}
          </span>
        </a>

        {/* Zone 2: Concise single-line desktop links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 md:flex lg:gap-7"
        >
          {gymConfig.navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative shrink-0 whitespace-nowrap text-xs font-medium tracking-wide text-[#A1A1AA] transition-colors duration-200 after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#E11D48] after:transition-all after:duration-200 hover:text-[#FAFAFA] hover:after:w-full lg:text-[13px]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Subtle Member Login + Primary CTA + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onMemberLoginClick}
            className={`hidden shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-xs font-medium text-[#D4D4D8] transition-all duration-200 hover:border-[#E11D48]/50 hover:bg-white/[0.08] hover:text-[#FAFAFA] active:scale-[0.98] sm:inline-flex ${
              scrolled ? 'h-8' : 'h-9'
            }`}
          >
            <User className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span>Member Login</span>
          </button>

          <button
            type="button"
            onClick={onBookTrialClick}
            className={`btn-crimson-shimmer hidden shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-4 text-xs font-semibold tracking-wide text-white sm:inline-flex ${
              scrolled ? 'h-8' : 'h-9'
            }`}
          >
            Book Free Trial
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#FAFAFA] transition-colors hover:border-[#E11D48]/50 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Floating Glass Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="mx-auto mt-2.5 max-w-5xl rounded-2xl border border-white/10 bg-[#0C0C10]/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {gymConfig.navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-white/[0.07] text-sm font-medium text-[#E4E4E7] transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleMobileMemberLoginClick}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:border-[#E11D48]/50"
            >
              <User className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
              <span>Member Login</span>
            </button>
            <button
              type="button"
              onClick={handleMobileTrialClick}
              className="btn-crimson-shimmer flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-white"
            >
              Book Free Trial
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
