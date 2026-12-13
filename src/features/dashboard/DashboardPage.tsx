import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowRight,
  CalendarClock,
  CalendarOff,
  CheckCircle2,
  Clock,
  Coffee,
  Play,
  Square,
  Users,
  Wallet,
} from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { LivePulse } from "@/components/ui/LivePulse";
import type { DashboardAnalytics } from "@/types/api";

function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

export function DashboardPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const { user, memberships, activeOrganizationId } = useAuthStore();

  const activeMembership = memberships.find((m) => m.organization_id === activeOrganizationId);
  const roleName = user?.is_super_admin
    ? "SUPER_ADMIN"
    : activeMembership?.role_name || "EMPLOYEE";
  const isAdmin = roleName === "SUPER_ADMIN" || roleName === "HR_ADMIN";
  const isManager = roleName === "MANAGER";
  const isManagement = isAdmin || isManager;

  const todayStr = new Date().toISOString().slice(0, 10);
  const nextWeekStr = new Date(Date.now() + 6 * 86400_000).toISOString().slice(0, 10);

  const {
    data: dashboard,
    isLoading: dashLoading,
    isError: dashError,
    error: dashErrObj,
    refetch: refetchDash,
  } = useQuery<DashboardAnalytics>({
    queryKey: ["reports-dashboard", activeOrganizationId],
    queryFn: async () => (await api.get("/reports/dashboard")).data,
    enabled: Boolean(activeOrganizationId) && isManagement,
  });

  const { data: todayData } = useQuery({
    queryKey: ["attendance-today", activeOrganizationId],
    queryFn: async () => (await api.get("/attendance/today")).data,
    enabled: Boolean(activeOrganizationId),
    retry: false,
  });

  const { data: recentHistory } = useQuery({
    queryKey: ["attendance-history-dash", activeOrganizationId],
    queryFn: async () => (await api.get("/attendance/history", { params: { page_size: 7 } })).data,
    enabled: Boolean(activeOrganizationId) && !isManagement,
  });

  const { data: leaveBalances = [] } = useQuery({
    queryKey: ["leave-balances-dash", activeOrganizationId],
    queryFn: async () => (await api.get("/leaves/balances")).data,
    enabled: Boolean(activeOrganizationId) && !isManagement,
    retry: false,
  });

  const { data: upcomingShifts = [] } = useQuery({
    queryKey: ["shifts-calendar-dash", activeOrganizationId, todayStr],
    queryFn: async () =>
      (await api.get("/shifts/calendar", { params: { start_date: todayStr, end_date: nextWeekStr } })).data,
    enabled: Boolean(activeOrganizationId),
    retry: false,
  });

  const [elapsedWork, setElapsedWork] = useState(0);
  useEffect(() => {
    setElapsedWork(todayData?.elapsed_work_seconds ?? 0);
  }, [todayData?.elapsed_work_seconds]);

  useEffect(() => {
    if (!todayData?.is_clocked_in || todayData?.is_on_break) return;
    const id = setInterval(() => setElapsedWork((prev) => prev + 1), 1000);
    return () => clearInterval(id);
  }, [todayData?.is_clocked_in, todayData?.is_on_break]);

  const invalidateAttendance = () => {
    queryClient.invalidateQueries({ queryKey: ["attendance-today"] });
    queryClient.invalidateQueries({ queryKey: ["attendance-history-dash"] });
    queryClient.invalidateQueries({ queryKey: ["reports-dashboard"] });
  };

  const clockInMut = useMutation({
    mutationFn: () => api.post("/attendance/clock-in", {}),
    onSuccess: () => {
      pushToast("Clocked in successfully", "success");
      invalidateAttendance();
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const clockOutMut = useMutation({
    mutationFn: () => api.post("/attendance/clock-out", {}),
    onSuccess: () => {
      pushToast("Clocked out successfully", "success");
      invalidateAttendance();
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const breakStartMut = useMutation({
    mutationFn: () => api.post("/attendance/break/start", { break_type: "short" }),
    onSuccess: () => {
      pushToast("Break started", "info");
      invalidateAttendance();
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const breakEndMut = useMutation({
    mutationFn: () => api.post("/attendance/break/end", {}),
    onSuccess: () => {
      pushToast("Break ended", "success");
      invalidateAttendance();
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const roleLabel =
    roleName === "SUPER_ADMIN"
      ? "Super Admin"
      : roleName === "HR_ADMIN"
        ? "HR Admin"
        : roleName === "MANAGER"
          ? "Manager"
          : "Employee";

  const quickLinks = isAdmin
    ? [
        { to: "/employees", label: "Employees", icon: Users },
        { to: "/payroll", label: "Payroll", icon: Wallet },
        { to: "/leaves", label: "Leave Queue", icon: CalendarOff },
        { to: "/reports", label: "Reports", icon: Clock },
      ]
    : [
        { to: "/leaves", label: "Leave Approvals", icon: CalendarOff },
        { to: "/timesheets", label: "Timesheets", icon: Clock },
        { to: "/shifts", label: "Shift Schedule", icon: CalendarClock },
        { to: "/attendance", label: "Team Attendance", icon: CheckCircle2 },
      ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Welcome back, {user?.full_name?.split(" ")[0] || "Team"}
            </h1>
            <Badge variant="info">{roleLabel}</Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{todayFormatted}</p>
        </div>

        <Card interactive className="flex flex-wrap items-center gap-4 px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <LivePulse active={Boolean(todayData?.is_clocked_in && !todayData?.is_on_break)} />
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Live Session
              </p>
            </div>
            <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
              {formatDuration(elapsedWork)}
            </p>
          </div>
          <Badge variant={todayData?.is_clocked_in ? "success" : "default"}>
            {todayData?.is_on_break
              ? "On Break"
              : todayData?.is_clocked_in
                ? "Clocked In"
                : "Clocked Out"}
          </Badge>
          <div className="flex items-center gap-2">
            {!todayData?.is_clocked_in ? (
              <Button onClick={() => clockInMut.mutate()} disabled={clockInMut.isPending}>
                <Play className="h-3.5 w-3.5" /> Clock In
              </Button>
            ) : (
              <>
                {!todayData?.is_on_break ? (
                  <Button
                    variant="outline"
                    onClick={() => breakStartMut.mutate()}
                    disabled={breakStartMut.isPending}
                  >
                    <Coffee className="h-3.5 w-3.5" /> Break
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => breakEndMut.mutate()}
                    disabled={breakEndMut.isPending}
                  >
                    End Break
                  </Button>
                )}
                <Button
                  variant="danger"
                  onClick={() => clockOutMut.mutate()}
                  disabled={clockOutMut.isPending}
                >
                  <Square className="h-3.5 w-3.5" /> Clock Out
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>

      {isManagement ? (
        <>
          {dashLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
          ) : dashError ? (
            <ErrorState
              message={getApiErrorMessage(dashErrObj, "Could not load dashboard metrics.")}
              onRetry={() => refetchDash()}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label={isAdmin ? "Total Employees" : "Team Members"}
                value={dashboard?.total_employees ?? 0}
                subtitle={`${dashboard?.currently_working ?? 0} currently clocked in`}
                icon={<Users className="h-4 w-4" />}
                pulse={(dashboard?.currently_working ?? 0) > 0}
              />
              <StatCard
                label="Present Today"
                value={dashboard?.present_today ?? 0}
                subtitle={`${dashboard?.late_today ?? 0} late · ${dashboard?.absent_today ?? 0} absent`}
                icon={<CheckCircle2 className="h-4 w-4 text-pulse" />}
              />
              <StatCard
                label="Avg Work Hours"
                value={`${dashboard?.average_work_hours ?? 0}h`}
                subtitle={`${dashboard?.total_overtime_hours ?? 0}h total overtime (7d)`}
                icon={<Clock className="h-4 w-4 text-primary-hover" />}
              />
              <StatCard
                label="Pending Approvals"
                value={(dashboard?.pending_leave_requests ?? 0) + (dashboard?.pending_timesheets ?? 0)}
                subtitle={`${dashboard?.pending_leave_requests ?? 0} leaves · ${dashboard?.pending_timesheets ?? 0} timesheets`}
                icon={<Badge variant="warning">Queue</Badge>}
              />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}>
                <Card interactive className="flex items-center justify-between px-4 py-3">
                  <span className="flex items-center gap-2.5 text-xs font-medium">
                    <Icon className="h-4 w-4 text-primary-hover" />
                    {label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Card>
              </Link>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card interactive className="p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold tracking-tight">7-Day Attendance Trend</h2>
                <span className="font-mono text-[11px] text-muted-foreground">ORG TIMEZONE</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboard?.weekly_trend ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--wp-border-hairline)" />
                    <XAxis dataKey="work_date" tick={{ fontSize: 11, fill: "var(--wp-text-secondary)" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--wp-text-secondary)" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--wp-bg-surface)",
                        borderColor: "var(--wp-border-hairline)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="present_count" name="Present" fill="var(--wp-accent)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="late_count" name="Late" fill="var(--wp-warning)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card interactive className="p-5">
              <h2 className="mb-4 text-sm font-semibold tracking-tight">Department Attendance</h2>
              <div className="space-y-3">
                {(dashboard?.department_breakdown ?? []).length === 0 ? (
                  <EmptyState
                    title="No departments yet"
                    description="Create departments to view live attendance distribution."
                  />
                ) : (
                  dashboard?.department_breakdown.map((d) => (
                    <div key={d.department_name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium">{d.department_name}</span>
                        <span className="font-mono tabular-nums text-muted-foreground">
                          {d.present_count}/{d.total_employees}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-pulse transition-all"
                          style={{
                            width: `${d.total_employees ? Math.round((d.present_count / d.total_employees) * 100) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      ) : (
        /* Employee Self-Service Dashboard (100% live backend data) */
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Leave Balances</h2>
              <Link to="/leaves" className="text-xs text-primary-hover hover:underline">
                Apply Leave
              </Link>
            </div>
            {leaveBalances.length === 0 ? (
              <EmptyState
                title="No balances allocated"
                description="Your HR admin can allocate annual and sick leave balances."
              />
            ) : (
              <div className="space-y-3">
                {leaveBalances.map((b: any) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2.5 text-xs"
                  >
                    <span className="font-medium">Year {b.year}</span>
                    <span className="font-mono tabular-nums text-pulse">
                      {b.remaining_days ?? b.allocated_days} days left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Upcoming Shifts (7d)</h2>
              <Link to="/shifts" className="text-xs text-primary-hover hover:underline">
                View All
              </Link>
            </div>
            {upcomingShifts.length === 0 ? (
              <EmptyState
                title="No upcoming shifts"
                description="Assigned shifts for the next 7 days appear here."
              />
            ) : (
              <div className="space-y-2 text-xs">
                {upcomingShifts.slice(0, 6).map((s: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2"
                  >
                    <span className="font-medium">{s.shift_date} · {s.shift_name}</span>
                    <span className="font-mono text-muted-foreground">
                      {new Date(s.start_at_utc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Recent Attendance</h2>
              <Link to="/attendance" className="text-xs text-primary-hover hover:underline">
                Full History
              </Link>
            </div>
            {(recentHistory?.items ?? []).length === 0 ? (
              <EmptyState
                title="No attendance logs yet"
                description="Clock in above to start recording your daily attendance."
              />
            ) : (
              <div className="space-y-2 text-xs">
                {(recentHistory?.items ?? []).map((row: any) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2"
                  >
                    <div>
                      <p className="font-mono font-medium">{row.work_date}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {Math.round((row.total_work_minutes / 60) * 100) / 100}h worked
                      </p>
                    </div>
                    <Badge variant={row.status === "present" ? "success" : "warning"}>
                      {row.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
