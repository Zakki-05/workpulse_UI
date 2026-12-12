import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  CalendarOff,
  CheckCircle2,
  Clock,
  Code2,
  FileSpreadsheet,
  Heart,
  MapPin,
  Moon,
  Receipt,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { LivePulse } from "@/components/ui/LivePulse";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

const QUICK_HIGHLIGHTS = [
  { icon: Clock, title: "Live Attendance & Breaks", to: "/attendance" },
  { icon: Wallet, title: "Payroll & Payslips ERP", to: "/payroll" },
  { icon: Receipt, title: "Expenses & Approvals", to: "/expenses" },
  { icon: ShieldCheck, title: "Multi-Tenant RBAC", to: "/login" },
];

const MODULES = [
  {
    icon: Clock,
    title: "Time & Attendance Engine",
    description:
      "Server-verified clock-ins, break timers, late-arrival rules, and Haversine GPS geofencing for distributed teams.",
    tags: ["GPS Geofence", "Break Logs", "Audit Trail"],
    accent: "from-[#703BF7]/35 via-[#262626]/60 to-[#141414]",
    metric: "96.8%",
    metricLabel: "On-time rate (sample)",
    to: "/attendance",
  },
  {
    icon: Wallet,
    title: "Payroll & Payslips",
    description:
      "Configure employee salary structures, generate monthly payroll cycles with tax & allowances, and issue clean payslips.",
    tags: ["Salary Rules", "Tax Auto-Calc", "Payslips"],
    accent: "from-emerald-500/25 via-[#262626]/60 to-[#141414]",
    metric: "1-Click",
    metricLabel: "Run & finalize cycle",
    to: "/payroll",
  },
  {
    icon: Receipt,
    title: "Expenses & Reimbursements",
    description:
      "Employees submit categorized expense claims while managers approve or reject in real time with full audit history.",
    tags: ["Categories", "Approvals", "Multi-Currency"],
    accent: "from-sky-500/25 via-[#262626]/60 to-[#141414]",
    metric: "Instant",
    metricLabel: "Manager review queue",
    to: "/expenses",
  },
  {
    icon: CalendarClock,
    title: "Shifts & Scheduling",
    description:
      "Build recurring, rotational, and overnight shifts across IANA timezones with zero overlap conflicts.",
    tags: ["Overnight", "Rotations", "Timezones"],
    accent: "from-[#A685FA]/25 via-[#262626]/60 to-[#141414]",
    metric: "24/7",
    metricLabel: "Multi-timezone ready",
    to: "/shifts",
  },
  {
    icon: CalendarOff,
    title: "Leave Management",
    description:
      "Track annual and sick leave balances, manage company holidays, and route requests cleanly to team leads.",
    tags: ["Balances", "Holidays", "Workflows"],
    accent: "from-amber-500/20 via-[#262626]/60 to-[#141414]",
    metric: "Auto",
    metricLabel: "Balance deduction",
    to: "/leaves",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description:
      "Real-time attendance trends, overtime tracking, and one-click CSV, Excel, and PDF exports ready for accounting.",
    tags: ["CSV / XLSX", "PDF Ready", "Dashboards"],
    accent: "from-indigo-500/30 via-[#262626]/60 to-[#141414]",
    metric: "3 Formats",
    metricLabel: "Instant report exports",
    to: "/reports",
  },
];

const OPEN_SOURCE_PILLARS = [
  {
    icon: Sparkles,
    title: "Every Feature Unlocked",
    description:
      "Attendance, geofencing, shifts, leaves, timesheets, Payroll, and Expenses — all included with zero paywalls.",
  },
  {
    icon: Server,
    title: "Self-Host Anywhere",
    description:
      "Deploy cleanly with Docker, Render, Vercel, and PostgreSQL. Your organization's data stays 100% yours.",
  },
  {
    icon: Code2,
    title: "MIT Licensed Code",
    description:
      "Built with FastAPI, SQLAlchemy 2.0, React, and TypeScript. Fork it, customize workflows, and ship faster.",
  },
];

const FAQS = [
  {
    q: "Is WorkPulse really free and open source?",
    a: "Yes. WorkPulse is released under the MIT license with no seat limits, no paid tiers, and no credit card required — you get every HR and ERP module out of the box.",
  },
  {
    q: "Can we manage multiple companies in one instance?",
    a: "Yes. WorkPulse is built multi-tenant from the ground up with strict organization isolation, per-company timezones, office geofences, and role-based memberships.",
  },
  {
    q: "How do roles and permissions work?",
    a: "Every user is scoped per organization as SUPER_ADMIN, HR_ADMIN, MANAGER, or EMPLOYEE. Permissions are enforced server-side across all 82+ API routes.",
  },
];

function SectionSpark() {
  return (
    <div aria-hidden="true" className="mb-3 flex items-center gap-1.5">
      <Sparkles className="h-5 w-5 text-[#666666]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#333333]" />
      <span className="h-1.5 w-1.5 rounded-full bg-[#262626]" />
    </div>
  );
}

export function LandingPage() {
  const { theme, toggleTheme } = useThemeStore();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Subtle floating ambient glow for Liquid Glass depth */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="liquid-orb-a absolute -top-32 right-[12%] h-[420px] w-[420px] rounded-full bg-[#703BF7]/15 blur-[130px]" />
        <div className="liquid-orb-b absolute top-[45%] left-[4%] h-[360px] w-[360px] rounded-full bg-[#A685FA]/10 blur-[130px]" />
      </div>

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* 1. Top Announcement Banner */}
      {bannerOpen && (
        <div className="relative z-30 border-b border-border bg-card/90 px-4 py-2.5 text-center text-xs text-muted-foreground backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 pr-8">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A685FA]" />
            <span>
              WorkPulse is <strong className="font-medium text-foreground">100% Free &amp; Open Source</strong> — Payroll &amp; Expenses ERP now included.{" "}
              <a href="#open-source" className="underline decoration-[#703BF7] underline-offset-4 hover:text-foreground">
                Learn More
              </a>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Dismiss announcement"
            className="absolute right-4 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground transition hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 2. Sticky Header Navigation */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <WorkPulseLogo size="sm" />
          </Link>

          <nav aria-label="Landing navigation" className="hidden items-center gap-1 md:flex">
            <a href="#home" className="rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground">
              Home
            </a>
            <a href="#modules" className="rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              Modules
            </a>
            <a href="#open-source" className="rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              Open Source
            </a>
            <a href="#faq" className="rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:border-[#4D4D4D] hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/login"
              className="hidden rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition hover:border-[#4D4D4D] sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#703BF7] px-4 py-2 text-xs font-medium text-white shadow-lg shadow-[#703BF7]/25 transition hover:bg-[#5f2ee6]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {/* 3. Split Hero Section (matches Figma Estatein layout) */}
        <section id="home" className="relative mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14">
          <div className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-[54px]">
                Run Your Entire Team with{" "}
                <span className="bg-gradient-to-r from-[#A685FA] via-[#703BF7] to-emerald-400 bg-clip-text text-transparent">
                  WorkPulse
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                A free, open-source workforce and ERP platform for attendance, GPS geofencing,
                shifts, leave workflows, payroll runs, and expense approvals — built cleanly for
                real teams of any size.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#modules"
                  className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-6 py-3 text-xs font-medium text-foreground transition hover:border-[#4D4D4D]"
                >
                  Explore Modules
                </a>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#703BF7] px-6 py-3 text-xs font-medium text-white shadow-lg shadow-[#703BF7]/30 transition hover:bg-[#5f2ee6]"
                >
                  Start Free Workspace <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* 3-Card Stat Strip */}
              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                <div className="liquid-glass rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">$0</p>
                  <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">Free Forever (MIT)</p>
                </div>
                <div className="liquid-glass rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">12+</p>
                  <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">HR &amp; ERP Modules</p>
                </div>
                <div className="liquid-glass rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">4</p>
                  <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">RBAC Access Roles</p>
                </div>
              </div>
            </motion.div>

            {/* Center Floating Circular Badge (Figma Signature Detail) */}
            <div className="pointer-events-none hidden lg:absolute lg:left-[47%] lg:top-[28%] lg:z-20 lg:flex lg:-translate-x-1/2">
              <div className="liquid-glass-strong flex h-24 w-24 items-center justify-center rounded-full border border-[#333333] p-2 shadow-2xl">
                <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-dashed border-[#4D4D4D] text-center">
                  <ArrowUpRight className="h-5 w-5 text-[#A685FA]" />
                  <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Open Source
                  </span>
                </div>
              </div>
            </div>

            {/* Right Visual Panel (Liquid Glass Live Preview) */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="liquid-glass-strong liquid-shimmer relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-[#703BF7]/20 via-card/90 to-background p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <LivePulse active />
                    <div>
                      <p className="text-xs font-semibold">Live Operations Preview</p>
                      <p className="text-[11px] text-muted-foreground">
                        Illustrative workspace snapshot
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                      Geofence Verified
                    </span>
                    <span className="rounded-lg border border-border bg-background/80 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums">
                      08:42:19
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Active Workforce</span>
                      <Users className="h-3.5 w-3.5 text-[#A685FA]" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">128</p>
                    <p className="mt-0.5 text-[11px] text-emerald-400">94.2% present today</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Payroll Cycle</span>
                      <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">Ready</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Auto tax &amp; payslips</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Pending Approvals</span>
                      <FileSpreadsheet className="h-3.5 w-3.5 text-amber-400" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">7</p>
                    <p className="mt-0.5 text-[11px] text-amber-400">4 leaves · 3 expenses</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Office Locations</span>
                      <MapPin className="h-3.5 w-3.5 text-sky-400" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">8</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Multi-org enabled</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4. 4-Card Quick Highlight Strip (matches Figma row below Hero) */}
        <section className="border-y border-border bg-card/30 py-4">
          <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {QUICK_HIGHLIGHTS.map(({ icon: Icon, title, to }) => (
              <Link
                key={title}
                to={to}
                className="liquid-glass group relative flex flex-col items-center justify-center rounded-xl px-5 py-6 text-center"
              >
                <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-[#666666] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A685FA]" />
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#703BF7]/40 bg-[#703BF7]/15 text-[#A685FA] ring-4 ring-[#703BF7]/10">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-3.5 text-xs font-medium text-foreground">{title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Featured Modules Grid (matches Figma Featured Properties cards) */}
        <section id="modules" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionSpark />
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Featured Modules
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Everything your organization needs to run HR, attendance, payroll, and expenses —
                cleanly modularized and unlocked for free.
              </p>
            </div>
            <Link
              to="/login"
              className="rounded-lg border border-border bg-card px-5 py-2.5 text-xs font-medium text-foreground transition hover:border-[#4D4D4D]"
            >
              Open Dashboard
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <motion.div
                  key={mod.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass liquid-shimmer flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    {/* Visual Card Header */}
                    <div
                      className={`relative flex h-36 flex-col justify-between overflow-hidden rounded-xl border border-border bg-gradient-to-br p-4 ${mod.accent}`}
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/30 text-white backdrop-blur-md">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
                          {mod.metric}
                        </p>
                        <p className="text-[11px] text-white/70">{mod.metricLabel}</p>
                      </div>
                    </div>

                    <h3 className="mt-5 text-base font-semibold tracking-tight">{mod.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {mod.description}
                    </p>

                    {/* Pill Tags (matches Figma Bedroom / Bathroom / Villa pills) */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {mod.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-muted/60 px-3 py-1 text-[11px] font-medium text-foreground/90"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-6 flex items-end justify-between gap-4 border-t border-border pt-4">
                    <div>
                      <p className="text-[11px] text-muted-foreground">License</p>
                      <p className="font-mono text-lg font-semibold tabular-nums">$0 Free</p>
                    </div>
                    <Link
                      to={mod.to}
                      className="rounded-lg bg-[#703BF7] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#5f2ee6]"
                    >
                      Launch Module
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 6. Free & Open Source Section */}
        <section id="open-source" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionSpark />
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Free &amp; Open Source Forever
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                No pricing tiers, no seat limits, and no hidden fees. Built openly under the MIT
                license for teams, founders, and developers worldwide.
              </p>
            </div>
            <span className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-emerald-400">
              <Heart className="h-3.5 w-3.5" /> MIT Licensed
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {OPEN_SOURCE_PILLARS.map(({ icon: Icon, title, description }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="liquid-glass rounded-2xl p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#703BF7]/35 bg-[#703BF7]/15 text-[#A685FA]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{description}</p>
                <div className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Included for everyone
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 7. Frequently Asked Questions (matches Figma FAQ 3-column grid) */}
        <section id="faq" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <SectionSpark />
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Quick answers about self-hosting, multi-tenant organizations, and open-source licensing.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {FAQS.map((item, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div key={item.q} className="liquid-glass flex flex-col justify-between rounded-2xl p-6">
                  <div>
                    <h3 className="text-base font-semibold leading-snug">{item.q}</h3>
                    <p
                      className={`mt-3 text-xs leading-relaxed text-muted-foreground ${
                        isOpen ? "" : "line-clamp-3"
                      }`}
                    >
                      {item.a}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    className="mt-5 w-fit rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition hover:border-[#4D4D4D]"
                  >
                    {isOpen ? "Show Less" : "Read More"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Full-Width Bottom CTA Banner (matches Figma bottom banner) */}
        <section className="border-t border-border bg-gradient-to-r from-[#703BF7]/10 via-card/60 to-background">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Start Running WorkPulse Today
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Create your free workspace in seconds — manage employees, attendance, shifts,
                payroll, and expenses from one modern platform.
              </p>
            </div>
            <Link
              to="/register"
              className="shrink-0 rounded-lg bg-[#703BF7] px-6 py-3 text-xs font-medium text-white shadow-lg shadow-[#703BF7]/30 transition hover:bg-[#5f2ee6]"
            >
              Create Free Workspace
            </Link>
          </div>
        </section>
      </main>

      {/* 9. Multi-Column Footer (matches Figma footer layout) */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <WorkPulseLogo size="sm" />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Free and open-source workforce management &amp; ERP platform. Built with FastAPI,
              PostgreSQL, React, TypeScript, and Liquid Glass UI.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Product</p>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><a href="#home" className="hover:text-foreground">Home</a></li>
              <li><a href="#modules" className="hover:text-foreground">Modules</a></li>
              <li><a href="#open-source" className="hover:text-foreground">Open Source</a></li>
              <li><a href="#faq" className="hover:text-foreground">FAQ</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">ERP Modules</p>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><Link to="/attendance" className="hover:text-foreground">Attendance</Link></li>
              <li><Link to="/payroll" className="hover:text-foreground">Payroll</Link></li>
              <li><Link to="/expenses" className="hover:text-foreground">Expenses</Link></li>
              <li><Link to="/reports" className="hover:text-foreground">Reports</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Account &amp; Legal</p>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><Link to="/login" className="hover:text-foreground">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-foreground">Create Workspace</Link></li>
              <li><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link to="/licenses" className="hover:text-foreground">Asset &amp; Licenses</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border bg-card/40 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
            <span>© {new Date().getFullYear()} WorkPulse. Free &amp; Open Source (MIT License).</span>
            <span>No paywalls · No tracking · Self-hostable</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
