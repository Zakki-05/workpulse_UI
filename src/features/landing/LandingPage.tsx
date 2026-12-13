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
  Database,
  FileSpreadsheet,
  Heart,
  Layers,
  Lock,
  MapPin,
  Moon,
  Radio,
  Receipt,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { LivePulse } from "@/components/ui/LivePulse";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Layers,
    title: "Create Your Organization",
    description:
      "Register a workspace with your timezone, working days, attendance grace period, and optional GPS geofence offices in under two minutes.",
  },
  {
    step: "02",
    icon: Users,
    title: "Add Teams, Roles & Shifts",
    description:
      "Import employees via CSV or add them individually, organize departments, assign overnight or rotating shifts, and configure leave balances.",
  },
  {
    step: "03",
    icon: BarChart3,
    title: "Run Operations End-to-End",
    description:
      "Track live clock-ins, approve timesheets and expense claims, finalize monthly payroll with payslips, and export CSV, Excel, or PDF reports.",
  },
];

const ROLE_MATRIX = [
  {
    role: "Super Admin",
    badge: "Platform Control",
    accent: "text-primary-hover border-primary/40 bg-primary/10",
    capabilities: [
      "Manage multiple organizations & workspace status",
      "Full access across attendance, shifts, leaves, payroll & expenses",
      "Configure system settings & subscription governance",
    ],
  },
  {
    role: "HR Admin",
    badge: "Org Operations",
    accent: "text-pulse border-pulse/40 bg-pulse/10",
    capabilities: [
      "Onboard employees, bulk CSV imports & department structures",
      "Approve corrections, leave requests, payroll runs & expenses",
      "Generate org-wide analytics & send announcements",
    ],
  },
  {
    role: "Manager",
    badge: "Team Oversight",
    accent: "text-secondary border-secondary/40 bg-secondary/10",
    capabilities: [
      "Monitor direct reports' attendance, breaks & working hours",
      "Approve direct reports' leave requests & shift changes",
      "Review submitted timesheets & send team notifications",
    ],
  },
  {
    role: "Employee",
    badge: "Self-Service",
    accent: "text-foreground border-border bg-muted/60",
    capabilities: [
      "Clock in/out with live break timer & attendance history",
      "Submit timesheets, leave requests & expense claims",
      "View personal payslips, shift calendar & notifications",
    ],
  },
];

const SECURITY_ARCHITECTURE = [
  {
    icon: Lock,
    title: "Argon2id & Rotating JWTs",
    description:
      "Passwords are hashed with Argon2id. Short-lived HS256 access tokens pair with SHA-256-hashed rotating refresh tokens and reuse detection.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Tenant Isolation",
    description:
      "Every protected request validates X-Organization-ID against active membership and role permissions enforced on backend dependencies.",
  },
  {
    icon: Radio,
    title: "Redis Scaling & Pub/Sub",
    description:
      "Atomic Redis Lua sliding-window rate limiting on auth routes plus Redis Pub/Sub broadcasting for real-time WebSocket notifications across replicas.",
  },
  {
    icon: Database,
    title: "PostgreSQL & Migrations",
    description:
      "SQLAlchemy 2.0 async engine tuned for Neon serverless pooling and multi-instance deployments with versioned Alembic schema migrations.",
  },
  {
    icon: Server,
    title: "Load-Balanced Ready",
    description:
      "Ships with Docker Compose and Nginx least_conn upstream balancing, WebSocket upgrade support, and /health + /ready probes.",
  },
  {
    icon: UserCheck,
    title: "Auditability & Privacy",
    description:
      "Immutable audit trails for attendance corrections, approvals, and auth events, paired with strict security headers and zero hidden tracking.",
  },
];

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
    accent: "from-primary/30 via-primary/10 to-card",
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
    accent: "from-pulse/25 via-pulse/10 to-card",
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
    accent: "from-secondary/25 via-secondary/10 to-card",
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
    accent: "from-primary/25 via-secondary/10 to-card",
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
    accent: "from-warning/25 via-warning/10 to-card",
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
    accent: "from-secondary/25 via-primary/10 to-card",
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
      <Sparkles className="h-5 w-5 text-secondary" />
      <span className="h-2.5 w-2.5 rounded-full bg-primary/40" />
      <span className="h-1.5 w-1.5 rounded-full bg-border" />
    </div>
  );
}

export function LandingPage() {
  const { theme, toggleTheme } = useThemeStore();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen overflow-x-clip liquid-ambient text-foreground">
      {/* Subtle floating ambient glow for Liquid Glass depth */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="liquid-orb-a absolute -top-32 right-[12%] h-[420px] w-[420px] rounded-full bg-primary/14 blur-[130px]" />
        <div className="liquid-orb-b absolute top-[45%] left-[4%] h-[360px] w-[360px] rounded-full bg-secondary/12 blur-[130px]" />
      </div>

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* 1. Top Announcement Banner */}
      {bannerOpen && (
        <div className="relative z-30 border-b border-border bg-card/85 px-4 py-2.5 text-center text-xs text-muted-foreground backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 pr-8">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-secondary" />
            <span>
              WorkPulse is <strong className="font-medium text-foreground">100% Free &amp; Open Source</strong> — Payroll &amp; Expenses ERP now included.{" "}
              <a href="#open-source" className="font-medium text-primary-hover underline decoration-primary/60 underline-offset-4 hover:text-foreground">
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
            <a href="#modules" className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              Modules
            </a>
            <a href="#how-it-works" className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              How It Works
            </a>
            <a href="#roles" className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              Roles
            </a>
            <a href="#security" className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              Security
            </a>
            <a href="#open-source" className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              Open Source
            </a>
            <a href="#faq" className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground transition hover:text-foreground">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/login"
              className="hidden rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition hover:border-primary/40 sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground primary-glow transition hover:bg-primary-hover"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {/* 3. Split Hero Section */}
        <section id="home" className="relative mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-[54px]">
                Run Your Entire Team with{" "}
                <span className="bg-gradient-to-r from-primary-hover via-primary to-secondary bg-clip-text text-transparent">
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
                  className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-6 py-3 text-xs font-medium text-foreground transition hover:border-primary/40"
                >
                  Explore Modules
                </a>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-xs font-medium text-primary-foreground primary-glow transition hover:bg-primary-hover"
                >
                  Start Free Workspace <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* 3-Card Stat Strip */}
              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                <div className="liquid-glass rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">$0</p>
                  <p className="mt-1 text-xs text-muted-foreground">Free Forever (MIT)</p>
                </div>
                <div className="liquid-glass rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">12+</p>
                  <p className="mt-1 text-xs text-muted-foreground">HR &amp; ERP Modules</p>
                </div>
                <div className="liquid-glass rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">4</p>
                  <p className="mt-1 text-xs text-muted-foreground">RBAC Access Roles</p>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Panel (Liquid Glass Live Preview) */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="liquid-glass-strong liquid-shimmer relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-card/90 to-background p-6">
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
                    <span className="rounded-full border border-pulse/30 bg-pulse/10 px-2.5 py-0.5 text-[11px] font-medium text-pulse">
                      Geofence Ready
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
                      <Users aria-hidden="true" className="h-3.5 w-3.5 text-primary-hover" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">128</p>
                    <p className="mt-0.5 text-[11px] text-pulse">Sample metric</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Payroll Cycle</span>
                      <Wallet aria-hidden="true" className="h-3.5 w-3.5 text-secondary" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">Ready</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Auto tax &amp; payslips</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Pending Approvals</span>
                      <FileSpreadsheet aria-hidden="true" className="h-3.5 w-3.5 text-warning" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">7</p>
                    <p className="mt-0.5 text-[11px] text-warning">Leaves &amp; expenses</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Office Locations</span>
                      <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-secondary" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold tabular-nums">8</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Multi-org enabled</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4. 4-Card Quick Highlight Strip */}
        <section className="border-y border-border bg-card/30 py-4">
          <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {QUICK_HIGHLIGHTS.map(({ icon: Icon, title, to }) => (
              <Link
                key={title}
                to={to}
                className="liquid-glass group relative flex flex-col items-center justify-center rounded-xl px-5 py-6 text-center"
              >
                <ArrowUpRight aria-hidden="true" className="absolute right-4 top-4 h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-hover" />
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-primary-hover ring-4 ring-primary/10">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </div>
                <span className="mt-3.5 text-xs font-medium text-foreground">{title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Featured Modules Grid */}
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
              className="rounded-lg border border-border bg-card px-5 py-2.5 text-xs font-medium text-foreground transition hover:border-primary/40"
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
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="liquid-glass liquid-shimmer flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div
                      className={`relative flex h-36 flex-col justify-between overflow-hidden rounded-xl border border-border bg-gradient-to-br p-4 ${mod.accent}`}
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background/70 text-primary-hover backdrop-blur-md">
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                          {mod.metric}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{mod.metricLabel}</p>
                      </div>
                    </div>

                    <h3 className="mt-5 text-base font-semibold tracking-tight">{mod.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {mod.description}
                    </p>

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

                  <div className="mt-6 flex items-end justify-between gap-4 border-t border-border pt-4">
                    <div>
                      <p className="text-[11px] text-muted-foreground">License</p>
                      <p className="font-mono text-lg font-semibold tabular-nums">$0 Free</p>
                    </div>
                    <Link
                      to={mod.to}
                      className="rounded-lg bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground transition hover:bg-primary-hover"
                    >
                      Launch Module
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 5b. How It Works (3-Step Workflow) */}
        <section id="how-it-works" className="border-y border-border bg-card/20 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <SectionSpark />
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                How WorkPulse Works
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Go from initial workspace creation to full attendance, scheduling, payroll, and
                expense operations in three straightforward steps.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
                <div
                  key={step}
                  className="liquid-glass rounded-2xl p-6 transition hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary-hover">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-lg font-semibold text-muted-foreground/70">
                      {step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5c. Role-Based Access Control Matrix */}
        <section id="roles" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionSpark />
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Built Around 4 Clear Roles
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Authorization is enforced on every backend API endpoint — not just hidden in the UI
                — so every team member sees exactly what they need.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition hover:border-primary/40"
            >
              Launch Workspace
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_MATRIX.map(({ role, badge, accent, capabilities }) => (
              <div key={role} className="liquid-glass flex flex-col rounded-2xl p-5">
                <span
                  className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${accent}`}
                >
                  {badge}
                </span>
                <h3 className="mt-3 text-base font-semibold text-foreground">{role}</h3>
                <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-muted-foreground">
                  {capabilities.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pulse"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 5d. Enterprise Architecture & Security */}
        <section id="security" className="border-y border-border bg-card/20 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <SectionSpark />
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Enterprise Architecture &amp; Security
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Designed as a clean modular FastAPI monolith with PostgreSQL, Redis, Nginx, and
                React — ready to run locally or scale horizontally across replicas.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SECURITY_ARCHITECTURE.map(({ icon: Icon, title, description }) => (
                <div key={title} className="liquid-glass rounded-2xl p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-secondary/30 bg-secondary/10 text-secondary">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-foreground">{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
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
            <span className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-pulse">
              <Heart aria-hidden="true" className="h-3.5 w-3.5" /> MIT Licensed
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {OPEN_SOURCE_PILLARS.map(({ icon: Icon, title, description }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="liquid-glass rounded-2xl p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/35 bg-primary/15 text-primary-hover">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{description}</p>
                <div className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-pulse">
                  <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" /> Included for everyone
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 7. Frequently Asked Questions */}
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
                    aria-expanded={isOpen}
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    className="mt-5 w-fit rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition hover:border-primary/40"
                  >
                    {isOpen ? "Show Less" : "Read More"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Full-Width Bottom CTA Banner */}
        <section className="border-t border-border bg-gradient-to-r from-primary/10 via-card/60 to-background">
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
              className="shrink-0 rounded-lg bg-primary px-6 py-3 text-xs font-medium text-primary-foreground primary-glow transition hover:bg-primary-hover"
            >
              Create Free Workspace
            </Link>
          </div>
        </section>
      </main>

      {/* 9. Multi-Column Footer */}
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
