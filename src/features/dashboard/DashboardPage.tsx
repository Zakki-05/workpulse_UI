import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CheckCircle2, Clock, Coffee, Play, Square, Users } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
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
  const { user, activeOrganizationId } = useAuthStore();

  const { data: dashboard, isLoading: dashLoading } = useQuery<DashboardAnalytics>({
    queryKey: ["reports-dashboard", activeOrganizationId],
    queryFn: async () => (await api.get("/reports/dashboard")).data,
    enabled: Boolean(activeOrganizationId),
  });

  const { data: todayData } = useQuery({
    queryKey: ["attendance-today", activeOrganizationId],
    queryFn: async () => (await api.get("/attendance/today")).data,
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {user?.full_name?.split(" ")[0] || "Team"}
          </h1>
          <p className="text-sm text-muted-foreground">{todayFormatted}</p>
        </div>

        <Card className="flex flex-wrap items-center gap-4 px-4 py-3">
          <div>
            <p className="text-[11px] font-medium uppercase text-muted-foreground">Live Timer</p>
            <p className="font-mono text-xl font-semibold">{formatDuration(elapsedWork)}</p>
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
                <Play className="h-4 w-4" /> Clock In
              </Button>
            ) : (
              <>
                {!todayData?.is_on_break ? (
                  <Button
                    variant="outline"
                    onClick={() => breakStartMut.mutate()}
                    disabled={breakStartMut.isPending}
                  >
                    <Coffee className="h-4 w-4" /> Break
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
                  <Square className="h-4 w-4" /> Clock Out
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Summary KPI Cards */}
      {dashLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Total Employees</span>
              <Users className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-bold">{dashboard?.total_employees ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dashboard?.currently_working ?? 0} currently clocked in
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Present Today</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{dashboard?.present_today ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dashboard?.late_today ?? 0} late · {dashboard?.absent_today ?? 0} absent
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Avg Work Hours</span>
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{dashboard?.average_work_hours ?? 0}h</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dashboard?.total_overtime_hours ?? 0}h total overtime (7d)
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Pending Approvals</span>
              <Badge variant="warning">Action</Badge>
            </div>
            <p className="mt-2 text-2xl font-bold">
              {(dashboard?.pending_leave_requests ?? 0) + (dashboard?.pending_timesheets ?? 0)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dashboard?.pending_leave_requests ?? 0} leaves · {dashboard?.pending_timesheets ?? 0}{" "}
              timesheets
            </p>
          </Card>
        </div>
      )}

      {/* Charts & Department Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold">7-Day Attendance Trend</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard?.weekly_trend ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="work_date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="present_count" name="Present" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late_count" name="Late" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Department Attendance</h2>
          <div className="space-y-3">
            {(dashboard?.department_breakdown ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No departments configured yet.</p>
            ) : (
              dashboard?.department_breakdown.map((d) => (
                <div key={d.department_name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{d.department_name}</span>
                    <span className="text-muted-foreground">
                      {d.present_count}/{d.total_employees}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary"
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
    </div>
  );
}
