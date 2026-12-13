import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CalendarOff,
  ChevronRight,
  Clock,
  Command,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Search,
  Settings,
  Sun,
  Timer,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import { Select } from "@/components/ui/primitives";
import { LivePulse } from "@/components/ui/LivePulse";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/attendance", label: "Attendance", icon: Clock },
  { to: "/time-tracking", label: "Time Tracking", icon: Timer },
  { to: "/timesheets", label: "Timesheets", icon: FileSpreadsheet },
  { to: "/employees", label: "Employees", icon: Users },
  { to: "/departments", label: "Departments", icon: Building2 },
  { to: "/shifts", label: "Shifts", icon: CalendarClock },
  { to: "/leaves", label: "Leave Management", icon: CalendarOff },
  { to: "/payroll", label: "Payroll", icon: Wallet },
  { to: "/expenses", label: "Expenses", icon: Receipt },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { user, memberships, activeOrganizationId, setActiveOrganizationId, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentNav = useMemo(
    () =>
      NAV_ITEMS.find((item) =>
        item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
      ) ?? NAV_ITEMS[0],
    [location.pathname]
  );

  const filteredCmdItems = useMemo(
    () =>
      NAV_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
      ),
    [cmdQuery]
  );

  const { data: unreadCount } = useQuery({
    queryKey: ["notifications-unread-count", activeOrganizationId],
    queryFn: async () => {
      const res = await api.get("/notifications", { params: { unread_only: true, page_size: 1 } });
      return res.data.total as number;
    },
    enabled: Boolean(activeOrganizationId),
    refetchInterval: 30_000,
  });

  const handleLogout = async () => {
    try {
      const rt = useAuthStore.getState().refreshToken;
      await api.post("/auth/logout", { refresh_token: rt });
    } catch {
      // ignore logout network errors
    } finally {
      logout();
      navigate("/login");
    }
  };

  return (
    <div className="relative flex min-h-screen bg-background text-foreground">
      {/* Subtle ambient Liquid Glass glow orbs behind every authenticated page */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="liquid-orb-a absolute -top-28 right-[8%] h-80 w-80 rounded-full bg-primary/14 blur-[120px]" />
        <div className="liquid-orb-b absolute bottom-[6%] left-[22%] h-72 w-72 rounded-full bg-secondary/10 blur-[120px]" />
      </div>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Command-First Collapsible Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-screen flex-col border-r border-border bg-sidebar transition-all duration-200 lg:sticky lg:top-0 lg:shrink-0 lg:translate-x-0",
          collapsed ? "lg:w-[70px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div
          className={cn(
            "flex border-b border-border transition-all",
            collapsed
              ? "flex-col items-center gap-2 px-2 py-3"
              : "h-14 items-center justify-between px-4"
          )}
        >
          <WorkPulseLogo size="sm" showWordmark={!collapsed} />
          <button
            className="hidden rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:block"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
          <button
            className="lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Command Hint */}
        {!collapsed && (
          <div className="px-3 pt-2.5 pb-1">
            <button
              onClick={() => setCmdOpen(true)}
              className="flex w-full items-center justify-between rounded-lg border border-border bg-background/70 px-3 py-1.5 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" /> Quick jump...
              </span>
              <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>
          </div>
        )}

        <nav aria-label="Primary navigation" className="sidebar-scroll min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2.5 py-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "bg-primary/15 text-primary-hover shadow-[inset_2px_0_0_0_var(--wp-primary)]"
                    : "text-muted-foreground hover:bg-muted/75 hover:text-foreground"
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-2.5">
          <div
            className={cn(
              "flex items-center justify-between rounded-lg bg-muted/50 px-2.5 py-2",
              collapsed && "justify-center"
            )}
          >
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{user?.full_name || "User"}</p>
                <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-danger"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Frosted-Glass Top Bar with Breadcrumbs */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-border bg-card/75 px-3 backdrop-blur-md sm:gap-4 sm:px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              className="shrink-0 rounded-lg p-1.5 hover:bg-muted lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="hidden text-muted-foreground sm:inline">WorkPulse</span>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-subtle sm:inline" />
              <span className="truncate font-medium text-foreground">{currentNav.label}</span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {memberships.length > 0 && (
              <Select
                aria-label="Organization selector"
                value={activeOrganizationId || ""}
                onChange={(e) => setActiveOrganizationId(e.target.value)}
                className="w-28 max-w-[38vw] py-1.5 text-xs sm:w-44"
              >
                {memberships.map((m) => (
                  <option key={m.organization_id} value={m.organization_id}>
                    {m.organization_name} ({m.role_name})
                  </option>
                ))}
              </Select>
            )}

            <button
              onClick={() => navigate("/notifications")}
              className="relative flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs hover:bg-muted sm:px-2.5"
              aria-label="Notifications"
            >
              <Bell className="h-3.5 w-3.5" />
              {(unreadCount ?? 0) > 0 && (
                <>
                  <LivePulse active />
                  <span className="font-mono text-[11px] tabular-nums">{unreadCount}</span>
                </>
              )}
            </button>

            <button
              onClick={toggleTheme}
              className="shrink-0 rounded-lg border border-border bg-card p-2 hover:bg-muted"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="relative z-10 min-w-0 flex-1 overflow-x-clip p-3 outline-none sm:p-4 lg:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Cmd+K Command Palette Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation"
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setCmdOpen(false)} />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
            <div className="flex items-center border-b border-border px-4">
              <Search aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                aria-label="Search modules"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to module..."
                className="w-full bg-transparent px-3 py-3 text-sm text-foreground placeholder:text-subtle outline-none"
              />
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ESC
              </kbd>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredCmdItems.map(({ to, label, icon: Icon }) => (
                <button
                  key={to}
                  onClick={() => {
                    navigate(to);
                    setCmdOpen(false);
                    setCmdQuery("");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
