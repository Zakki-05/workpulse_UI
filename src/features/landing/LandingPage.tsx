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
  Users,
} from "lucide-react";
import { useThemeStore } from "@/stores/themeStore";
import { Button, Card } from "@/components/ui/primitives";

const FEATURES = [
  {
    icon: Clock,
    title: "Precision Time & Attendance",
    description:
      "Server-verified clock-in/out, break tracking, late/early detection, and immutable audit trails.",
  },
  {
    icon: MapPin,
    title: "GPS & Geofence Verification",
    description:
      "Consent-first location checks against approved office radii with impossible-travel anomaly flags.",
  },
  {
    icon: CalendarClock,
    title: "Shifts & Leave Workflows",
    description:
      "Recurring and overnight shifts across timezones, plus holiday-aware leave balances and approvals.",
  },
  {
    icon: FileSpreadsheet,
    title: "Payroll-Ready Timesheets",
    description:
      "Auto-generated daily, weekly, and monthly timesheets with locking and Excel/PDF exports.",
  },
  {
    icon: BarChart3,
    title: "Workforce Intelligence",
    description:
      "Real-time attendance trends, department utilization, absenteeism rates, and overtime outliers.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Tenant Security & RBAC",
    description:
      "Strict organization isolation, Argon2id hashing, rotating refresh tokens, and granular permissions.",
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              WP
            </div>
            <span className="text-lg font-semibold tracking-tight">WorkPulse</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-border p-2 hover:bg-muted"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button>
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground">
            <Users className="h-3.5 w-3.5 text-primary" />
            Enterprise Time Tracking &amp; Workforce Management
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Every shift, timesheet, and team metric in{" "}
            <span className="text-primary">one pulse.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            WorkPulse unifies geofenced attendance, automated working-hour calculations, shift
            scheduling, leave approvals, and payroll-ready exports in a secure multi-tenant
            platform.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register">
              <Button className="px-6 py-2.5 text-base">
                Create Organization Workspace <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" className="px-6 py-2.5 text-base">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> UTC-accurate across timezones
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Role &amp; permission isolation
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> CSV, Excel &amp; PDF exports
            </span>
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Built for modern HR, Managers, and Teams
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Everything required to run reliable workforce operations without spreadsheets.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="p-6 transition hover:border-primary/40">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} WorkPulse. Multi-tenant Workforce Management SaaS.
      </footer>
    </div>
  );
}
