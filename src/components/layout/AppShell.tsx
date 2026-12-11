import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CalendarOff,
  Clock,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Timer,
  Users,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import { Select } from "@/components/ui/primitives";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/attendance", label: "Attendance", icon: Clock },
  { to: "/time-tracking", label: "Time Tracking", icon: Timer },
  { to: "/timesheets", label: "Timesheets", icon: FileSpreadsheet },
  { to: "/employees", label: "Employees", icon: Users },
  { to: "/departments", label: "Departments", icon: Building2 },
  { to: "/shifts", label: "Shifts", icon: CalendarClock },
  { to: "/leaves", label: "Leave Management", icon: CalendarOff },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { user, memberships, activeOrganizationId, setActiveOrganizationId, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const { data: unreadData } = useQuery({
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
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card transition-transform lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              WP
            </div>
            <span className="text-lg font-semibold tracking-tight">WorkPulse</span>
          </div>
          <button
            className="lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{user?.full_name || "User"}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/80 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 hover:bg-muted lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative hidden sm:block">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    navigate(`/employees?search=${encodeURIComponent(searchQuery.trim())}`);
                  }
                }}
                placeholder="Search employees..."
                className="w-64 rounded-lg border border-border bg-background py-1.5 pr-3 pl-9 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {memberships.length > 0 && (
              <Select
                aria-label="Organization selector"
                value={activeOrganizationId || ""}
                onChange={(e) => setActiveOrganizationId(e.target.value)}
                className="w-44 py-1.5 text-xs"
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
              className="relative rounded-lg border border-border p-2 hover:bg-muted"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {(unreadData ?? 0) > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {unreadData}
                </span>
              )}
            </button>

            <button
              onClick={toggleTheme}
              className="rounded-lg border border-border p-2 hover:bg-muted"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
