import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface WorkPulseLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  animated?: boolean;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-8 w-9", text: "text-sm" },
  md: { box: "h-10 w-12", text: "text-base" },
  lg: { box: "h-16 w-20", text: "text-xl" },
  xl: { box: "h-24 w-28", text: "text-2xl" },
};

export function WorkPulseLogo({
  size = "sm",
  animated = true,
  showWordmark = false,
  className,
}: WorkPulseLogoProps) {
  const uid = useId().replace(/:/g, "");
  const leftGrad = `wp-left-${uid}`;
  const rightGrad = `wp-right-${uid}`;
  const pulseGrad = `wp-pulse-${uid}`;
  const glowFilter = `wp-glow-${uid}`;
  const dims = SIZE_MAP[size];
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animated && !prefersReducedMotion;

  return (
    <div className={cn("group inline-flex items-center gap-2.5 select-none", className)}>
      <motion.div
        whileHover={shouldAnimate ? { scale: 1.1 } : undefined}
        whileTap={shouldAnimate ? { scale: 0.96 } : undefined}
        transition={{ type: "spring", stiffness: 360, damping: 20 }}
        className={cn("relative flex items-center justify-center", dims.box)}
      >
        {/* Ambient radial pulse glow behind the center peak */}
        {shouldAnimate && (
          <div
            aria-hidden="true"
            className="wp-halo-breath pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.42)_0%,rgba(59,130,246,0.22)_50%,transparent_75%)] blur-md"
          />
        )}

        <svg
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="geometricPrecision"
          className={cn(
            "relative h-full w-full shrink-0 overflow-visible transition-transform duration-300",
            shouldAnimate && "wp-logo-heartbeat"
          )}
          role="img"
          aria-label="WorkPulse logo"
        >
          <defs>
            <linearGradient id={leftGrad} x1="8" y1="22" x2="48" y2="86" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="55%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>

            <linearGradient id={rightGrad} x1="72" y1="86" x2="112" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>

            <linearGradient id={pulseGrad} x1="16" y1="54" x2="104" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="48%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>

            <filter id={glowFilter} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left Geometric W Ribbon */}
          <motion.path
            d="M12 24 H27 L34 40 H24 L19 30 H17 L27 52 H18 L12 24 Z"
            fill={`url(#${leftGrad})`}
            initial={shouldAnimate ? { opacity: 0, x: -4 } : undefined}
            animate={shouldAnimate ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
          <motion.path
            d="M19 56 H28 L37 76 L43 62 L49 71 L38 88 H33 L19 56 Z"
            fill={`url(#${leftGrad})`}
            initial={shouldAnimate ? { opacity: 0, y: 4 } : undefined}
            animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
          />

          {/* Right Geometric W Ribbon */}
          <motion.path
            d="M108 24 H93 L86 40 H96 L101 30 H103 L93 52 H102 L108 24 Z"
            fill={`url(#${rightGrad})`}
            initial={shouldAnimate ? { opacity: 0, x: 4 } : undefined}
            animate={shouldAnimate ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
          <motion.path
            d="M101 56 H92 L83 76 L77 62 L71 71 L82 88 H87 L101 56 Z"
            fill={`url(#${rightGrad})`}
            initial={shouldAnimate ? { opacity: 0, y: 4 } : undefined}
            animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
          />

          {/* Base Heartbeat ECG Pulse Wave */}
          <motion.path
            d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
            stroke={`url(#${pulseGrad})`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={shouldAnimate ? { pathLength: 0, opacity: 0.4 } : undefined}
            animate={shouldAnimate ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />

          {/* Traveling Live Pulse Energy Spark (normalized pathLength for crisp motion at any size) */}
          {shouldAnimate && (
            <>
              <path
                d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                pathLength={100}
                stroke="#34D399"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={`url(#${glowFilter})`}
                className="wp-pulse-trace opacity-60"
              />
              <path
                d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                pathLength={100}
                stroke="#F8FAFC"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={`url(#${glowFilter})`}
                className="wp-pulse-trace"
              />
            </>
          )}
        </svg>
      </motion.div>

      {showWordmark && (
        <span className={cn("font-semibold tracking-tight text-foreground", dims.text)}>
          Work
          <span
            className={cn(
              shouldAnimate ? "wp-wordmark-pulse" : "text-primary-hover"
            )}
          >
            Pulse
          </span>
        </span>
      )}
    </div>
  );
}
