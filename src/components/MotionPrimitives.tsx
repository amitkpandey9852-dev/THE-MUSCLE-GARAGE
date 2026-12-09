import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

/**
 * Returns true only on desktop devices with a fine pointer (mouse/trackpad)
 * and when the user has not requested reduced motion. Ensures zero cursor
 * listeners or 3D tilt overhead on touch/mobile devices.
 */
export function useDesktopInteractiveMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReduced) {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, [prefersReduced]);

  return enabled;
}

/**
 * Thin 2px crimson scroll-progress laser fixed at the very top of the viewport.
 * Pure GPU-composited scaleX transform.
 */
export function ScrollProgressLaser() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-white/[0.04]"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#BE123C] via-[#E11D48] to-[#FB7185] shadow-[0_0_14px_rgba(225,29,72,0.85),0_0_28px_rgba(225,29,72,0.45)] will-change-transform"
      />
    </div>
  );
}

/**
 * Hardware-accelerated radial crimson spotlight (rgba(225, 29, 72, 0.14))
 * that smoothly follows the mouse cursor across the viewport on desktop.
 * Uses compositor-only translate3d via motion values (zero React re-renders).
 */
export function CursorSpotlight() {
  const enabled = useDesktopInteractiveMotion();
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);
  const rawOpacity = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 180, damping: 28, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 180, damping: 28, mass: 0.4 });
  const opacity = useSpring(rawOpacity, { stiffness: 200, damping: 30 });

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      rawX.set(e.clientX - 280);
      rawY.set(e.clientY - 280);
      rawOpacity.set(1);
    };

    const handlePointerLeave = () => {
      rawOpacity.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [enabled, rawX, rawY, rawOpacity]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, opacity }}
      className="pointer-events-none fixed left-0 top-0 z-[5] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.14)_0%,rgba(225,29,72,0.05)_38%,transparent_70%)] will-change-transform"
    />
  );
}

type GlareTone = 'crimson' | 'gold' | 'silver' | 'bronze';

interface HolographicTiltCardProps {
  children: ReactNode;
  className?: string;
  glareTone?: GlareTone;
  maxTilt?: number;
  roundedClass?: string;
}

const GLARE_COLORS: Record<GlareTone, string> = {
  crimson: 'rgba(225, 29, 72, 0.22)',
  gold: 'rgba(251, 191, 36, 0.24)',
  silver: 'rgba(244, 244, 245, 0.2)',
  bronze: 'rgba(251, 146, 60, 0.22)',
};

/**
 * Interactive 3D perspective tilt wrapper (rotateX / rotateY with spring physics)
 * plus a dynamic specular light reflection sweep across the card surface.
 * Automatically becomes a zero-overhead static wrapper on touch/mobile & reduced motion.
 */
export function HolographicTiltCard({
  children,
  className = '',
  glareTone = 'crimson',
  maxTilt = 7.5,
  roundedClass = 'rounded-2xl',
}: HolographicTiltCardProps) {
  const enabled = useDesktopInteractiveMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const rawGlareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.5 });
  const glareOpacity = useSpring(rawGlareOpacity, { stiffness: 260, damping: 26 });

  const glareBg = useMotionTemplate`radial-gradient(380px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.14), ${GLARE_COLORS[glareTone]} 32%, transparent 68%)`;

  const handleMouseMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!enabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width; // 0..1
    const py = (event.clientY - rect.top) / rect.height; // 0..1

    const tiltX = (0.5 - py) * (maxTilt * 2);
    const tiltY = (px - 0.5) * (maxTilt * 2);

    rawRotateX.set(tiltX);
    rawRotateY.set(tiltY);
    glareX.set(px * 100);
    glareY.set(py * 100);
    rawGlareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    if (!enabled) return;
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlareOpacity.set(0);
  };

  if (!enabled) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative [perspective:1100px] ${className}`}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative flex h-full w-full will-change-transform"
      >
        {children}

        {/* Dynamic Specular Light Reflection Sweep */}
        <motion.div
          aria-hidden="true"
          style={{
            background: glareBg,
            opacity: glareOpacity,
          }}
          className={`pointer-events-none absolute inset-0 z-20 mix-blend-screen ${roundedClass}`}
        />
      </motion.div>
    </div>
  );
}
