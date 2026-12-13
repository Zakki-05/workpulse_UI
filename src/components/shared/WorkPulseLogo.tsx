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
  sm: { box: "h-9 w-10", text: "text-sm" },
  md: { box: "h-11 w-12", text: "text-base" },
  lg: { box: "h-16 w-20", text: "text-xl" },
  xl: { box: "h-24 w-28", text: "text-2xl" },
};

const EXTRUSION_SLICES = [
  { dx: 5.5, dy: 6.2, left: "#111033", right: "#082438" },
  { dx: 4.4, dy: 5.0, left: "#19154A", right: "#0A304A" },
  { dx: 3.3, dy: 3.7, left: "#241D66", right: "#0E3F61" },
  { dx: 2.2, dy: 2.5, left: "#312885", right: "#12517C" },
  { dx: 1.1, dy: 1.2, left: "#4338CA", right: "#1D6FA8" },
];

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

  // Interactive 3D pointer tilt (stronger angles for unmistakably tactile 3D feel)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 280, damping: 18 });
  const smoothY = useSpring(mouseY, { stiffness: 280, damping: 18 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-34, 34]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [26, -26]);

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
        {/* Ambient radial pulse glow */}
        {shouldAnimate && (
          <div
            aria-hidden="true"
            className="wp-halo-breath pointer-events-none absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.52)_0%,rgba(59,130,246,0.34)_48%,transparent_76%)] blur-md"
          />
        )}

        {/* Tilted 3D Orbital Halo Ring */}
        {shouldAnimate && (
          <div
            aria-hidden="true"
            className="wp-logo-orbit-ring pointer-events-none absolute inset-[-2px] rounded-full border border-cyan-400/35"
          >
            <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-emerald-300 shadow-[0_0_8px_2px_rgba(52,211,153,0.95)]" />
          </div>
        )}

        {/* Interactive 3D Tilt Wrapper (no filter here so preserve-3d stays true!) */}
        <motion.div
          style={shouldAnimate ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
          whileHover={shouldAnimate ? { scale: 1.16 } : undefined}
          whileTap={shouldAnimate ? { scale: 0.95 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="relative h-full w-full"
        >
          {/* Continuous 3D Floating Body */}
          <div
            className={cn(
              "relative h-full w-full",
              shouldAnimate && "wp-logo-3d-body"
            )}
          >
            {/* Dynamic Ground Shadow Disc */}
            {shouldAnimate && (
              <div
                aria-hidden="true"
                className="wp-logo-3d-shadow pointer-events-none absolute inset-x-1 -bottom-0.5 h-2.5 rounded-full bg-blue-500/45 blur-[4px]"
              />
            )}

            {/* Front 3D Extruded W Emblem (real stacked geometric depth slices) */}
            <svg
              viewBox="0 0 120 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              shapeRendering="geometricPrecision"
              className="relative h-full w-full shrink-0 overflow-visible"
              role="img"
              aria-label="WorkPulse logo"
            >
              <defs>
                <linearGradient id={leftGrad} x1="8" y1="20" x2="50" y2="88" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#A5B4FC" />
                  <stop offset="42%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#3730A3" />
                </linearGradient>

                <linearGradient id={rightGrad} x1="70" y1="88" x2="112" y2="20" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3730A3" />
                  <stop offset="48%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#67E8F9" />
                </linearGradient>

                <linearGradient id={bevelGrad} x1="10" y1="18" x2="110" y2="90" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                  <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#67E8F9" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {/* True 3D Extrusion Depth Slices (visible thickness at every size & angle) */}
              {EXTRUSION_SLICES.map((s, idx) => (
                <g key={idx} transform={`translate(${s.dx}, ${s.dy})`}>
                  <path d="M12 24 H27 L34 40 H24 L19 30 H17 L27 52 H18 L12 24 Z" fill={s.left} />
                  <path d="M19 56 H28 L37 76 L43 62 L49 71 L38 88 H33 L19 56 Z" fill={s.left} />
                  <path d="M108 24 H93 L86 40 H96 L101 30 H103 L93 52 H102 L108 24 Z" fill={s.right} />
                  <path d="M101 56 H92 L83 76 L77 62 L71 71 L82 88 H87 L101 56 Z" fill={s.right} />
                </g>
              ))}

              {/* Front Metallic W Faces with crisp white-to-cyan bevel rim */}
              <path
                d="M12 24 H27 L34 40 H24 L19 30 H17 L27 52 H18 L12 24 Z"
                fill={`url(#${leftGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="1.2"
              />
              <path
                d="M19 56 H28 L37 76 L43 62 L49 71 L38 88 H33 L19 56 Z"
                fill={`url(#${leftGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="1.2"
              />
              <path
                d="M108 24 H93 L86 40 H96 L101 30 H103 L93 52 H102 L108 24 Z"
                fill={`url(#${rightGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="1.2"
              />
              <path
                d="M101 56 H92 L83 76 L77 62 L71 71 L82 88 H87 L101 56 Z"
                fill={`url(#${rightGrad})`}
                stroke={`url(#${bevelGrad})`}
                strokeWidth="1.2"
              />
            </svg>

            {/* Elevated Foreground 3D ECG Heartbeat Wave (floats forward in Z-space) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              shapeRendering="geometricPrecision"
              className="wp-logo-3d-pulse pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id={`${pulseGrad}-fg`} x1="16" y1="54" x2="104" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="48%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
                <filter id={`${glowFilter}-fg`} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft shadow of pulse wave cast onto W body */}
              <path
                d="M18 52 H37 L44 37 L51 62 L60 16 L69 62 L76 37 L83 52 H102"
                stroke="#020617"
                strokeOpacity="0.55"
                strokeWidth="5.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Main vibrant pulse wave */}
              <motion.path
                d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                stroke={`url(#${pulseGrad}-fg)`}
                strokeWidth="5.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={shouldAnimate ? { pathLength: 0, opacity: 0.4 } : undefined}
                animate={shouldAnimate ? { pathLength: 1, opacity: 1 } : undefined}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              />

              {/* Traveling live energy spark */}
              {shouldAnimate && (
                <>
                  <path
                    d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                    pathLength={100}
                    stroke="#34D399"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#${glowFilter}-fg)`}
                    className="wp-pulse-trace opacity-75"
                  />
                  <path
                    d="M18 48 H37 L44 33 L51 58 L60 12 L69 58 L76 33 L83 48 H102"
                    pathLength={100}
                    stroke="#FFFFFF"
                    strokeWidth="3.6"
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
