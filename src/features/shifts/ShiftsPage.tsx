import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";

export function ShiftsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");

  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 6 * 86400_000).toISOString().slice(0, 10);

  const { data: shifts = [] } = useQuery({
    queryKey: ["shifts", orgId],
    queryFn: async () => (await api.get("/shifts")).data,
    enabled: Boolean(orgId),
  });

  const { data: calendar = [] } = useQuery({
    queryKey: ["shifts-calendar", orgId, today],
    queryFn: async () =>
      (await api.get("/shifts/calendar", { params: { start_date: today, end_date: nextWeek } }))
        .data,
    enabled: Boolean(orgId),
  });

  const createShift = useMutation({
    mutationFn: () => api.post("/shifts", { name, start_time: startTime, end_time: endTime }),
    onSuccess: () => {
      setName("");
      pushToast("Shift created", "success");
      queryClient.invalidateQueries({ queryKey: ["shifts"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Shifts &amp; Scheduling</h1>
        <p className="text-xs text-muted-foreground">
          Define recurring or overnight shift templates and view weekly schedules.
        </p>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold">Create Shift Template</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <Input aria-label="Shift name" placeholder="Shift name (e.g. Night Shift)" value={name} onChange={(e) => setName(e.target.value)} />
          <Input aria-label="Shift start time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          <Input aria-label="Shift end time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          <Button onClick={() => createShift.mutate()} disabled={!name.trim()}>
            Create Shift
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Shift Templates ({shifts.length})</h2>
          {shifts.length === 0 ? (
            <EmptyState title="No shifts yet" description="Create a shift template above." />
          ) : (
            <div className="space-y-2">
              {shifts.map((s: any) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.start_time} – {s.end_time}
                    </p>
                  </div>
                  {s.is_overnight && <Badge variant="info">Overnight</Badge>}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">7-Day Schedule ({calendar.length})</h2>
          {calendar.length === 0 ? (
            <EmptyState title="No scheduled shifts" description="Assign employees to shifts to populate the calendar." />
          ) : (
            <div className="space-y-2 text-xs">
              {calendar.slice(0, 12).map((c: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between rounded-lg border border-border p-2.5">
                  <span className="font-medium">{c.shift_date} · {c.shift_name}</span>
                  <span className="text-muted-foreground">
                    {new Date(c.start_at_utc).toLocaleTimeString()} – {new Date(c.end_at_utc).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
