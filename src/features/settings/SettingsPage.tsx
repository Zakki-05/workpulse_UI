import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Card, Input } from "@/components/ui/primitives";

export function SettingsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);

  const { data: org } = useQuery({
    queryKey: ["org-current", orgId],
    queryFn: async () => (await api.get("/organizations/current")).data,
    enabled: Boolean(orgId),
  });

  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("18:00");
  const [grace, setGrace] = useState(15);
  const [geofenceRequired, setGeofenceRequired] = useState(false);

  useEffect(() => {
    if (!org) return;
    setName(org.name || "");
    setTimezone(org.timezone || "UTC");
    setWorkStart(org.settings?.work_start_time || "09:00");
    setWorkEnd(org.settings?.work_end_time || "18:00");
    setGrace(org.settings?.grace_period_minutes ?? 15);
    setGeofenceRequired(Boolean(org.settings?.geofence_required));
  }, [org]);

  const saveProfile = useMutation({
    mutationFn: () => api.put("/organizations/current", { name, timezone }),
    onSuccess: () => {
      pushToast("Organization profile updated", "success");
      queryClient.invalidateQueries({ queryKey: ["org-current"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const savePolicies = useMutation({
    mutationFn: () =>
      api.put("/organizations/current/settings", {
        working_days: org?.settings?.working_days || [1, 2, 3, 4, 5],
        work_start_time: workStart,
        work_end_time: workEnd,
        grace_period_minutes: Number(grace),
        geofence_required: geofenceRequired,
      }),
    onSuccess: () => {
      pushToast("Attendance policies updated", "success");
      queryClient.invalidateQueries({ queryKey: ["org-current"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Organization Settings</h1>
        <p className="text-xs text-muted-foreground">
          Configure timezone, working hours, grace period, and geofencing policies.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h2 className="text-sm font-semibold">General Profile</h2>
          <div>
            <label htmlFor="settings-org-name" className="mb-1 block text-xs font-medium">Organization Name</label>
            <Input id="settings-org-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="settings-org-tz" className="mb-1 block text-xs font-medium">IANA Timezone</label>
            <Input id="settings-org-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
          </div>
          <Button onClick={() => saveProfile.mutate()} disabled={saveProfile.isPending}>
            Save Profile
          </Button>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-sm font-semibold">Attendance &amp; Geofence Policies</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="settings-work-start" className="mb-1 block text-xs font-medium">Work Start</label>
              <Input id="settings-work-start" type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)} />
            </div>
            <div>
              <label htmlFor="settings-work-end" className="mb-1 block text-xs font-medium">Work End</label>
              <Input id="settings-work-end" type="time" value={workEnd} onChange={(e) => setWorkEnd(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="settings-grace" className="mb-1 block text-xs font-medium">Grace Period (minutes)</label>
            <Input
              id="settings-grace"
              type="number"
              value={grace}
              onChange={(e) => setGrace(Number(e.target.value))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={geofenceRequired}
              onChange={(e) => setGeofenceRequired(e.target.checked)}
            />
            Require GPS geofence verification for clock-in/out
          </label>
          <Button onClick={() => savePolicies.mutate()} disabled={savePolicies.isPending}>
            Save Policies
          </Button>
        </Card>
      </div>
    </div>
  );
}
