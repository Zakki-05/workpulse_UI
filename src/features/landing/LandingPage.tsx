import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Lock,
  MapPin,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { LivePulse } from "@/components/ui/LivePulse";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

const FEATURES = [
  {
    icon: Clock,
    title: "Precision Time & Attendance",
    description:
      "Server-verified clock-in/out, break tracking, late arrival & early departure detection, and immutable attendance event logs.",
    span: "lg:col-span-2",
  },
  {
    icon: MapPin,
    title: "GPS & Geofencing",
    description:
      "Consent-first Haversine radius checks against approved office locations with impossible-travel anomaly detection.",
    span: "",
  },
  {
    icon: CalendarClock,
    title: "Shifts & Leave Workflows",
    description:
      "Recurring, rotational, and overnight shifts across timezones, plus holiday-aware leave balances and manager approvals.",
    span: "",
  },
  {
    icon: FileSpreadsheet,
    title: "Payroll-Ready Timesheets",
    description:
      "Auto-generated daily, weekly, and monthly timesheets from verified sessions with approval locking and Excel/PDF exports.",
    span: "lg:col-span-2",
  },
  {
    icon: BarChart3,
    title: "Workforce Intelligence",
    description:
      "Real-time attendance trends, department utilization, absenteeism rates, and automated overtime outlier detection.",
    span: "",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Tenant Security & RBAC",
    description:
      "Strict organization isolation, Argon2id password hashing, rotating refresh tokens with reuse detection, and PBAC guards.",
    span: "lg:col-span-2",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Configure Workspace & Policies",
    description:
      "Set organization IANA timezone, working days, grace periods, break & overtime rules, holidays, and office geofence radii.",
  },
  {
    step: "02",
    title: "Track Live Attendance & Shifts",
    description:
      "Employees clock in/out and log breaks with server-side UTC timestamps, live counters, and overnight shift support.",
  },
  {
    step: "03",
    title: "Approve & Export Payroll",
    description:
      "Managers review leave and timesheets in one place, lock approved periods, and export clean CSV, Excel, or PDF reports.",
  },
];

const ROLES = [
  {
    role: "Super Admin",
    badge: "Platform",
    points: [
      "Manage all tenant organizations",
      "Suspend or activate workspaces",
      "Configure SaaS plans & entitlements",
    ],
  },
  {
    role: "HR Admin",
    badge: "Organization",
    points: [
      "Manage employees, departments & teams",
      "Configure policies, shifts & holidays",
      "Approve timesheets & export reports",
    ],
  },
  {
    role: "Manager",
    badge: "Team Scope",
    points: [
      "Monitor assigned team attendance",
      "Approve or reject direct-report leaves",
      "Review & approve team timesheets",
    ],
  },
  {
    role: "Employee",
    badge: "Self-Service",
    points: [
      "Clock in/out & track break timers",
      "View personal shifts & timesheets",
      "Apply for leave & track balances",
    ],
  },
];

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    limit: "Up to 10 employees",
    features: ["Clock-in/out & breaks", "GPS geofencing", "Weekly timesheets", "CSV exports"],
    highlighted: false,
  },
  {
    name: "Starter",
    price: "$29",
    period: "/ month",
    limit: "Up to 50 employees",
    features: ["Everything in Free", "Shift scheduling & calendars", "Leave workflows", "Excel & PDF exports"],
    highlighted: false,
  },
  {
    name: "Professional",
    price: "$79",
    period: "/ month",
    limit: "Up to 250 employees",
    features: [
      "Everything in Starter",
      "Intelligent workforce analytics",
      "Consent-first facial verification",
      "Overtime anomaly detection",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "annual",
    limit: "10,000+ employees",
    features: [
      "Everything in Professional",
      "Dedicated SLA & audit exports",
      "Custom onboarding & support",
      "Multi-org governance",
    ],
    highlighted: false,
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-background text-foreground obsidian-radial-glow">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {/* Sticky Frosted-Glass Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <WorkPulseLogo size="sm" showWordmark />

            <nav aria-label="Primary navigation" className="hidden items-center gap-5 text-xs font-medium text-muted-foreground md:flex">
              <a href="#features" className="hover:text-foreground">Features</a>
              <a href="#workflow" className="hover:text-foreground">Workflow</a>
              <a href="#roles" className="hover:text-foreground">Roles</a>
              <a href="#plans" className="hover:text-foreground">Plans</a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-border bg-card p-2 hover:bg-muted"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button>
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main id="main-content" tabIndex={-1} className="outline-none">
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-14 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="mb-5 flex justify-center">
            <WorkPulseLogo size="lg" />
          </div>
          <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
            <LivePulse active />
            Multi-Tenant Workforce OS · UTC-Accurate &amp; Audit-Ready
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Every shift, timesheet, and team metric in{" "}
            <span className="text-primary-hover">one pulse.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm text-muted-foreground sm:text-base">
            WorkPulse unifies geofenced attendance, server-verified working hours, overnight shift
            scheduling, holiday-aware leave workflows, and payroll-ready exports in one secure
            platform.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register">
              <Button className="px-5 py-2.5 text-sm">
                Create Organization Workspace <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" className="px-5 py-2.5 text-sm">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-pulse" /> Argon2id &amp; Rotating JWTs
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-pulse" /> Organization-level isolation
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-pulse" /> CSV, Excel &amp; PDF exports
            </span>
          </div>
        </motion.div>

        {/* Sample Product Preview Bento Card */}
        <Card className="mx-auto mt-12 max-w-4xl overflow-hidden p-5 text-left">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <LivePulse active />
              <div>
                <p className="text-xs font-semibold">
                  Sample Interface Preview{" "}
                  <span className="font-normal text-muted-foreground">(Illustrative Data)</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Example dashboard layout · Values shown are placeholders, not customer statistics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="success">Geofence Verified</Badge>
              <span className="rounded-lg border border-border bg-background px-3 py-1 font-mono text-sm font-semibold tabular-nums">
                08:42:19
              </span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-background/70 p-3.5">
              <p className="text-[11px] text-muted-foreground">Active Workforce</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">128</p>
              <p className="mt-0.5 text-[11px] text-pulse">94.2% utilization</p>
            </div>
            <div className="rounded-lg border border-border bg-background/70 p-3.5">
              <p className="text-[11px] text-muted-foreground">On-Time Rate</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">96.8%</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">15m grace policy</p>
            </div>
            <div className="rounded-lg border border-border bg-background/70 p-3.5">
              <p className="text-[11px] text-muted-foreground">Pending Approvals</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">7</p>
              <p className="mt-0.5 text-[11px] text-warning">4 leaves · 3 sheets</p>
            </div>
            <div className="rounded-lg border border-border bg-background/70 p-3.5">
              <p className="text-[11px] text-muted-foreground">Overtime (7d)</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">18.5h</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">1.5x multiplier</p>
            </div>
          </div>
        </Card>
      </section>

      {/* Architecture Highlights Strip */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center sm:grid-cols-4 sm:px-6">
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-primary-hover">10</p>
            <p className="mt-1 text-xs text-muted-foreground">Isolated Business Modules</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-primary-hover">PostgreSQL</p>
            <p className="mt-1 text-xs text-muted-foreground">Relational Schema + Alembic Migrations</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-primary-hover">4</p>
            <p className="mt-1 text-xs text-muted-foreground">Granular RBAC Roles</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold tabular-nums text-primary-hover">3</p>
            <p className="mt-1 text-xs text-muted-foreground">Payroll Export Formats</p>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <Badge variant="info">Capabilities</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Engineered for HR, Managers, and Distributed Teams
          </h2>
          <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
            Every workflow backed by server-side validation, tenant isolation, and audit logs.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description, span }) => (
            <Card key={title} interactive className={`p-6 ${span}`}>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary-hover">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-sm font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 text-center">
          <Badge variant="success">Workflow</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            From workspace setup to payroll export in minutes
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <Card key={item.step} interactive className="p-6">
              <span className="font-mono text-xs font-semibold text-primary-hover">
                STEP {item.step}
              </span>
              <h3 className="mt-2 text-base font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Role-Based Access Matrix */}
      <section id="roles" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 text-center">
          <Badge variant="default">Access Control</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Permission-Based Access for Every Role
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <Card key={r.role} interactive className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{r.role}</h3>
                <Badge variant="info">{r.badge}</Badge>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                {r.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pulse" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* SaaS Plans */}
      <section id="plans" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <Badge variant="info">Subscription Plans</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Built to scale from 10 to 10,000+ employees
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              interactive
              className={`flex flex-col justify-between p-6 ${
                plan.highlighted ? "border-primary/60 primary-glow" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{plan.name}</h3>
                  {plan.highlighted && <Badge variant="info">Full Analytics</Badge>}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-mono text-2xl font-bold tabular-nums">{plan.price}</span>
                  <span className="text-xs text-muted-foreground">{plan.period}</span>
                </div>
                <p className="mt-1 text-xs font-medium text-primary-hover">{plan.limit}</p>
                <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-pulse" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/register" className="mt-6 block">
                <Button variant={plan.highlighted ? "primary" : "outline"} className="w-full">
                  Select {plan.name}
                </Button>
              </Link>
            </Card>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-border bg-card/60 p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">Pricing &amp; Billing Disclosures</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              All prices are listed in <strong>USD</strong> and{" "}
              <strong>exclude applicable taxes</strong> (such as VAT, GST, or sales tax).
            </li>
            <li>
              <strong>Billing &amp; renewal:</strong> Paid plans (Starter and Professional) are
              billed monthly and renew automatically unless cancelled before the next billing cycle.
              Enterprise plans are quoted annually under a separate agreement.
            </li>
            <li>
              <strong>Trial &amp; cancellation:</strong> The Free plan has no time limit for up to
              10 employees. Paid subscriptions can be cancelled at any time from workspace settings
              with no cancellation fee; access continues through the end of the paid period.
            </li>
            <li>
              No hidden mandatory setup fees are added at checkout.
            </li>
          </ul>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Card className="flex flex-col items-center justify-between gap-6 p-8 text-center sm:flex-row sm:text-left">
          <div>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-primary-hover sm:justify-start">
              <Sparkles aria-hidden="true" className="h-4 w-4" /> Self-service workspace setup
            </div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              Launch your organization&apos;s WorkPulse workspace today.
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Includes multi-tenant isolation, attendance engine, timesheets, and analytics.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Link to="/register">
              <Button>
                Create Workspace <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/40 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Building2 aria-hidden="true" className="h-4 w-4 text-primary-hover" />
            <span className="font-semibold text-foreground">WorkPulse</span>
            <span>· Multi-Tenant Workforce Management SaaS</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5">
            <span className="flex items-center gap-1">
              <Lock aria-hidden="true" className="h-3.5 w-3.5" /> Argon2id + PBAC Secured
            </span>
            <Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link to="/licenses" className="hover:text-foreground">Asset &amp; Licenses</Link>
            <Link to="/login" className="hover:text-foreground">Sign In</Link>
            <Link to="/register" className="hover:text-foreground">Register</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
