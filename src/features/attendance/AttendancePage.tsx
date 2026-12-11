import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui/primitives";

export function AttendancePage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [includeLocation, setIncludeLocation] = useState(false);

  const { data: todayData } = useQuery({
    queryKey: ["attendance-today", orgId],
    queryFn: async () => (await api.get("/attendance/today")).data,
    enabled: Boolean(orgId),
    retry: false,
  });

  const { data: historyData, isLoading } = useQuery({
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
        () => resolve({}),
        { enableHighAccuracy: true, timeout: 5000 }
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

  const items = historyData?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Attendance</h1>
          <p className="text-sm text-muted-foreground">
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
            <MapPin className="h-3.5 w-3.5 text-primary" />
            Share GPS for geofence verification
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

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No attendance records yet"
              description="Clock in to create your first attendance session."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Clock In</th>
                  <th className="px-4 py-3">Clock Out</th>
                  <th className="px-4 py-3">Work</th>
                  <th className="px-4 py-3">Break</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Geofence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((r: any) => (
                  <tr key={r.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{r.work_date}</td>
                    <td className="px-4 py-3">{new Date(r.clock_in_at).toLocaleTimeString()}</td>
                    <td className="px-4 py-3">
                      {r.clock_out_at ? new Date(r.clock_out_at).toLocaleTimeString() : "Active"}
                    </td>
                    <td className="px-4 py-3">{(r.total_work_minutes / 60).toFixed(2)}h</td>
                    <td className="px-4 py-3">{r.total_break_minutes}m</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          r.status === "present"
                            ? "success"
                            : r.status === "late"
                              ? "warning"
                              : "default"
                        }
                      >
                        {r.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {r.is_geofence_verified ? "Verified" : "Unverified"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
