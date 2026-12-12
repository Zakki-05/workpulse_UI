import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button } from "@/components/ui/primitives";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { LivePulse } from "@/components/ui/LivePulse";

interface AttendanceRow {
  id: string;
  work_date: string;
  clock_in_at: string;
  clock_out_at: string | null;
  total_work_minutes: number;
  total_break_minutes: number;
  status: string;
  is_geofence_verified: boolean;
}

export function AttendancePage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [includeLocation, setIncludeLocation] = useState(true);

  const { data: todayData } = useQuery({
    queryKey: ["attendance-today", orgId],
    queryFn: async () => (await api.get("/attendance/today")).data,
    enabled: Boolean(orgId),
    retry: false,
  });

  const {
    data: historyData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["attendance-history", orgId],
    queryFn: async () => (await api.get("/attendance/history", { params: { page_size: 20 } })).data,
    enabled: Boolean(orgId),
  });

  const getCoords = (): Promise<{ latitude?: number; longitude?: number; accuracy_meters?: number }> =>
    new Promise((resolve) => {
      if (!includeLocation || !navigator.geolocation) {
        resolve({});
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy_meters: pos.coords.accuracy,
          }),
        () => {
          pushToast(
            "Location permission denied or unavailable — allow GPS in your browser or disable Geofence Required in Settings.",
            "error"
          );
          resolve({});
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["attendance-today"] });
    queryClient.invalidateQueries({ queryKey: ["attendance-history"] });
  };

  const clockInMut = useMutation({
    mutationFn: async () => api.post("/attendance/clock-in", await getCoords()),
    onSuccess: () => {
      pushToast("Clocked in", "success");
      refresh();
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const clockOutMut = useMutation({
    mutationFn: async () => api.post("/attendance/clock-out", await getCoords()),
    onSuccess: () => {
      pushToast("Clocked out", "success");
      refresh();
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const columns: Column<AttendanceRow>[] = [
    {
      key: "work_date",
      header: "Date",
      render: (r) => <span className="font-mono font-medium tabular-nums">{r.work_date}</span>,
    },
    {
      key: "clock_in_at",
      header: "Clock In",
      render: (r) => (
        <span className="font-mono tabular-nums">
          {new Date(r.clock_in_at).toLocaleTimeString()}
        </span>
      ),
    },
    {
      key: "clock_out_at",
      header: "Clock Out",
      render: (r) =>
        r.clock_out_at ? (
          <span className="font-mono tabular-nums">
            {new Date(r.clock_out_at).toLocaleTimeString()}
          </span>
        ) : (
          <LivePulse active label="Active" />
        ),
    },
    {
      key: "work",
      header: "Work",
      render: (r) => (
        <span className="font-mono tabular-nums">{(r.total_work_minutes / 60).toFixed(2)}h</span>
      ),
    },
    {
      key: "break",
      header: "Break",
      render: (r) => <span className="font-mono tabular-nums">{r.total_break_minutes}m</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge
          variant={
            r.status === "present" ? "success" : r.status === "late" ? "warning" : "default"
          }
        >
          {r.status}
        </Badge>
      ),
    },
    {
      key: "geofence",
      header: "Geofence",
      render: (r) => (
        <span className="text-xs text-muted-foreground">
          {r.is_geofence_verified ? "Verified" : "Unverified"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Attendance</h1>
          <p className="text-xs text-muted-foreground">
            Clock in/out, manage breaks, and review verified attendance logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs">
            <input
              type="checkbox"
              checked={includeLocation}
              onChange={(e) => setIncludeLocation(e.target.checked)}
            />
            <MapPin className="h-3.5 w-3.5 text-primary-hover" />
            Share GPS for geofence
          </label>
          {!todayData?.is_clocked_in ? (
            <Button onClick={() => clockInMut.mutate()} disabled={clockInMut.isPending}>
              Clock In
            </Button>
          ) : (
            <Button
              variant="danger"
              onClick={() => clockOutMut.mutate()}
              disabled={clockOutMut.isPending}
            >
              Clock Out
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
        <strong className="font-medium text-foreground">Location privacy:</strong> GPS coordinates
        are optional and requested only during an explicit clock-in or clock-out event when you
        enable the checkbox above. WorkPulse never performs background tracking. Coordinates are
        restricted to authorized organization personnel and governed by your workspace retention
        policy.{" "}
        <Link to="/privacy" className="text-primary-hover hover:underline">
          Privacy Policy
        </Link>
      </div>

      <DataTable
        caption="Attendance history"
        columns={columns}
        data={historyData?.items ?? []}
        rowKey={(r) => r.id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getApiErrorMessage(error, "Could not load attendance history.")}
        onRetry={() => refetch()}
        emptyTitle="No attendance records yet"
        emptyDescription="Clock in to create your first attendance session."
      />
    </div>
  );
}
