import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  MapPin,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { Button, Card } from "@/components/ui/primitives";
import { LivePulse } from "@/components/ui/LivePulse";

const FEATURES = [
  {
    icon: Clock,
    title: "Precision Time & Attendance",
    description:
      "Server-verified clock-in/out, break tracking, late/early detection, and immutable audit trails.",
    span: "lg:col-span-2",
  },
  {
    icon: MapPin,
    title: "GPS & Geofencing",
    description:
      "Consent-first location checks against approved office radii with impossible-travel flags.",
    span: "",
  },
  {
    icon: CalendarClock,
    title: "Shifts & Leave Workflows",
    description:
      "Recurring and overnight shifts across timezones, plus holiday-aware leave balances.",
    span: "",
  },
  {
    icon: FileSpreadsheet,
    title: "Payroll-Ready Timesheets",
    description:
      "Auto-generated daily, weekly, and monthly timesheets with locking and Excel/PDF exports.",
    span: "lg:col-span-2",
  },
  {
    icon: BarChart3,
    title: "Workforce Intelligence",
    description:
      "Real-time attendance trends, department utilization, absenteeism rates, and overtime outliers.",
    span: "",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Tenant Security & RBAC",
    description:
      "Strict organization isolation, Argon2id hashing, rotating refresh tokens, and granular permissions.",
    span: "lg:col-span-2",
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-background text-foreground obsidian-radial-glow">
      <header className="sticky top-0 z-30 border-b border-border bg-background/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground primary-glow">
              WP
            </div>
            <span className="text-sm font-semibold tracking-tight">WorkPulse</span>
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

      <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
            <LivePulse active />
            Enterprise Time Tracking &amp; Workforce OS
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Every shift, timesheet, and team metric in{" "}
            <span className="text-primary-hover">one pulse.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm text-muted-foreground sm:text-base">
            WorkPulse unifies geofenced attendance, server-verified working hours, shift
            scheduling, leave approvals, and payroll-ready exports in a multi-tenant platform.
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
              <CheckCircle2 className="h-3.5 w-3.5 text-pulse" /> UTC-accurate across timezones
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-pulse" /> Role &amp; permission isolation
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-pulse" /> CSV, Excel &amp; PDF exports
            </span>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Engineered for HR, Managers, and Distributed Teams
          </h2>
          <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
            Modular workforce operations with real-time telemetry and zero spreadsheets.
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

      <footer className="border-t border-border py-8 text-center text-xs text-subtle">
        © {new Date().getFullYear()} WorkPulse. Enterprise Obsidian Workforce SaaS.
      </footer>
    </div>
  );
}
