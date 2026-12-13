import { useId, type MouseEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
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
  const bevelGrad = `wp-bevel-${uid}`;
  const glowFilter = `wp-glow-${uid}`;
  const dims = SIZE_MAP[size];
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animated && !prefersReducedMotion;

  // Interactive 3D pointer tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 20 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-24, 24]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [20, -20]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!shouldAnimate) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      className={cn("group inline-flex items-center gap-2.5 select-none", className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className={cn("relative flex items-center justify-center wp-logo-3d-stage", dims.box)}>
        {/* Ambient radial pulse glow behind the center peak */}
        {shouldAnimate && (
          <div
            aria-hidden="true"
            className="wp-halo-breath pointer-events-none absolute -inset-1 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.45)_0%,rgba(59,130,246,0.28)_50%,transparent_76%)] blur-md"
          />
        )}

        {/* Interactive 3D Tilt Wrapper */}
        <motion.div
          style={shouldAnimate ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
          whileHover={shouldAnimate ? { scale: 1.12 } : undefined}
          whileTap={shouldAnimate ? { scale: 0.96 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          className="relative h-full w-full"
        >
          {/* Floating 3D Body */}
          <div
            className={cn(
              "relative h-full w-full",
              shouldAnimate && "wp-logo-3d-body"
            )}
          >
            {/* Floor shadow disc in Z-depth */}
            {shouldAnimate && (
              <div
                aria-hidden="true"
                className="wp-logo-3d-shadow pointer-events-none absolute inset-x-1 bottom-0 h-2 rounded-full bg-blue-500/40 blur-[4px]"
              />
            )}

            {/* Back 3D Extrusion Layer (creates physical thickness) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="wp-logo-3d-depth pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <path
                d="M12 24 H27 L34 40 H24 L19 30 H17 L27 52 H18 L12 24 Z"
                fill="#1E1B4B"
              />
              <path
                d="M19 56 H28 L37 76 L43 62 L49 71 L38 88 H33 L19 56 Z"
                fill="#1E1B4B"
              />
              <path
                d="M108 24 H93 L86 40 H96 L101 30 H103 L93 52 H102 L108 24 Z"
                fill="#0C4A6E"
              />
              <path
                d="M101 56 H92 L83 76 L77 62 L71 71 L82 88 H87 L101 56 Z"
                fill="#0C4A6E"
              />
            </svg>

            {/* Primary Front 3D W Emblem */}
            <svg
              viewBox="0 0 120 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              shapeRendering="geometricPrecision"
              className={cn(
                "relative h-full w-full shrink-0 overflow-visible drop-shadow-[0_6px_12px_rgba(37,99,235,0.35)]",
                shouldAnimate && "wp-logo-heartbeat"
              )}
              role="img"
              aria-label="WorkPulse logo"
            >
              <defs>
                <linearGradient id={leftGrad} x1="8" y1="22" x2="48" y2="86" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="50%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#3730A3" />
                </linearGradient>

                <linearGradient id={rightGrad} x1="72" y1="86" x2="112" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3730A3" />
                  <stop offset="50%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#67E8F9" />
                </linearGradient>

                <linearGradient id={bevelGrad} x1="12" y1="20" x2="108" y2="88" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                  <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.35" />
                </linearGradient>

                <linearGradient id={pulseGrad} x1="16" y1="54" x2="104" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="48%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>

                <filter id={glowFilter} x="-35%" y="-35%" width="170%" height="170%">
                  <feGaussianBlur stdDeviation="2.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Left Geometric W Ribbon + Bevel Highlight */}
              <motion.path
                d="M12 24 H27 L34 40 H24 L19 30 H17 L27 52 H18 L12 24 Z"
                fill={`url(#${leftGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="0.9"
                initial={shouldAnimate ? { opacity: 0, x: -4 } : undefined}
                animate={shouldAnimate ? { opacity: 1, x: 0 } : undefined}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
              <motion.path
                d="M19 56 H28 L37 76 L43 62 L49 71 L38 88 H33 L19 56 Z"
                fill={`url(#${leftGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="0.9"
                initial={shouldAnimate ? { opacity: 0, y: 4 } : undefined}
                animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
              />

              {/* Right Geometric W Ribbon + Bevel Highlight */}
              <motion.path
                d="M108 24 H93 L86 40 H96 L101 30 H103 L93 52 H102 L108 24 Z"
                fill={`url(#${rightGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="0.9"
                initial={shouldAnimate ? { opacity: 0, x: 4 } : undefined}
                animate={shouldAnimate ? { opacity: 1, x: 0 } : undefined}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
              <motion.path
                d="M101 56 H92 L83 76 L77 62 L71 71 L82 88 H87 L101 56 Z"
                fill={`url(#${rightGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="0.9"
                initial={shouldAnimate ? { opacity: 0, y: 4 } : undefined}
                animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
              />
            </svg>

            {/* Elevated Foreground Heartbeat ECG Layer (floats in front at translateZ(14px)) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              shapeRendering="geometricPrecision"
              className={cn(
                "wp-logo-3d-pulse pointer-events-none absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_3px_8px_rgba(16,185,129,0.55)]",
                shouldAnimate && "wp-logo-heartbeat"
              )}
            >
              <defs>
                <linearGradient id={`${pulseGrad}-fg`} x1="16" y1="54" x2="104" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="48%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
                <filter id={`${glowFilter}-fg`} x="-35%" y="-35%" width="170%" height="170%">
                  <feGaussianBlur stdDeviation="2.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <motion.path
                d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                stroke={`url(#${pulseGrad}-fg)`}
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={shouldAnimate ? { pathLength: 0, opacity: 0.4 } : undefined}
                animate={shouldAnimate ? { pathLength: 1, opacity: 1 } : undefined}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              />
              {shouldAnimate && (
                <>
                  <path
                    d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                    pathLength={100}
                    stroke="#34D399"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#${glowFilter}-fg)`}
                    className="wp-pulse-trace opacity-65"
                  />
                  <path
                    d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                    pathLength={100}
                    stroke="#F8FAFC"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#${glowFilter}-fg)`}
                    className="wp-pulse-trace"
                  />
                </>
              )}
            </svg>
          </div>
        </motion.div>
      </div>

      {showWordmark && (
        <span
          className={cn(
            "font-semibold tracking-tight text-foreground wp-wordmark-3d",
            dims.text
          )}
        >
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
