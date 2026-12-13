import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Card, Input } from "@/components/ui/primitives";

export function DepartmentsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);

  const [deptName, setDeptName] = useState("");
  const [teamName, setTeamName] = useState("");
  const [locName, setLocName] = useState("");
  const [lat, setLat] = useState("12.9716");
  const [lng, setLng] = useState("77.5946");

  const { data: departments = [] } = useQuery({
    queryKey: ["departments", orgId],
    queryFn: async () => (await api.get("/departments")).data,
    enabled: Boolean(orgId),
  });

  const { data: teams = [] } = useQuery({
    queryKey: ["teams", orgId],
    queryFn: async () => (await api.get("/teams")).data,
    enabled: Boolean(orgId),
  });

  const { data: locations = [] } = useQuery({
    queryKey: ["locations", orgId],
    queryFn: async () => (await api.get("/locations")).data,
    enabled: Boolean(orgId),
  });

  const addDept = useMutation({
    mutationFn: () => api.post("/departments", { name: deptName }),
    onSuccess: () => {
      setDeptName("");
      pushToast("Department created", "success");
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const addTeam = useMutation({
    mutationFn: () => api.post("/teams", { name: teamName }),
    onSuccess: () => {
      setTeamName("");
      pushToast("Team created", "success");
      queryClient.invalidateQueries({ queryKey: ["teams"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const addLoc = useMutation({
    mutationFn: () =>
      api.post("/locations", {
        name: locName,
        latitude: Number(lat),
        longitude: Number(lng),
        geofence_radius_meters: 150,
      }),
    onSuccess: () => {
      setLocName("");
      pushToast("Office location added", "success");
      queryClient.invalidateQueries({ queryKey: ["locations"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Departments, Teams &amp; Locations</h1>
        <p className="text-xs text-muted-foreground">
          Configure organizational structure and approved geofence coordinates.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold">Departments ({departments.length})</h2>
          <div className="flex gap-2">
            <Input aria-label="Department name" placeholder="Department name" value={deptName} onChange={(e) => setDeptName(e.target.value)} />
            <Button onClick={() => addDept.mutate()} disabled={!deptName.trim()}>Add</Button>
          </div>
          <ul className="space-y-2 text-sm">
            {departments.map((d: any) => (
              <li key={d.id} className="rounded-lg border border-border px-3 py-2">{d.name}</li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold">Teams ({teams.length})</h2>
          <div className="flex gap-2">
            <Input aria-label="Team name" placeholder="Team name" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
            <Button onClick={() => addTeam.mutate()} disabled={!teamName.trim()}>Add</Button>
          </div>
          <ul className="space-y-2 text-sm">
            {teams.map((t: any) => (
              <li key={t.id} className="rounded-lg border border-border px-3 py-2">{t.name}</li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold">Geofence Locations ({locations.length})</h2>
          <div className="space-y-2">
            <Input aria-label="Office location name" placeholder="Office name" value={locName} onChange={(e) => setLocName(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <Input aria-label="Office latitude" placeholder="Lat" value={lat} onChange={(e) => setLat(e.target.value)} />
              <Input aria-label="Office longitude" placeholder="Lng" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <Button className="w-full" onClick={() => addLoc.mutate()} disabled={!locName.trim()}>
              Add Location (150m radius)
            </Button>
          </div>
          <ul className="space-y-2 text-xs">
            {locations.map((l: any) => (
              <li key={l.id} className="rounded-lg border border-border px-3 py-2">
                <p className="font-medium text-sm">{l.name}</p>
                <p className="text-muted-foreground">
                  {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)} · {l.geofence_radius_meters}m
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
