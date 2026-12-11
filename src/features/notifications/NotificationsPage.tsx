import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);

  const { data } = useQuery({
    queryKey: ["notifications", orgId],
    queryFn: async () => (await api.get("/notifications", { params: { page_size: 50 } })).data,
    enabled: Boolean(orgId),
  });

  const { data: prefs } = useQuery({
    queryKey: ["notification-prefs", orgId],
    queryFn: async () => (await api.get("/notifications/preferences")).data,
    enabled: Boolean(orgId),
  });

  const markAllMut = useMutation({
    mutationFn: () => api.post("/notifications/read-all"),
    onSuccess: () => {
      pushToast("All notifications marked as read", "success");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const togglePrefMut = useMutation({
    mutationFn: (patch: Record<string, boolean>) => api.put("/notifications/preferences", patch),
    onSuccess: () => {
      pushToast("Preferences saved", "success");
      queryClient.invalidateQueries({ queryKey: ["notification-prefs"] });
    },
  });

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Manage real-time alerts and channel preferences.
          </p>
        </div>
        <Button variant="outline" onClick={() => markAllMut.mutate()}>
          Mark All Read
        </Button>
      </div>

      {prefs && (
        <Card className="flex flex-wrap gap-6 p-4 text-sm">
          {(["in_app_enabled", "email_enabled", "attendance_reminders", "leave_alerts", "timesheet_alerts"] as const).map(
            (key) => (
              <label key={key} className="flex items-center gap-2 capitalize">
                <input
                  type="checkbox"
                  checked={Boolean(prefs[key])}
                  onChange={(e) => togglePrefMut.mutate({ [key]: e.target.checked })}
                />
                {key.replaceAll("_", " ")}
              </label>
            )
          )}
        </Card>
      )}

      <div className="space-y-2">
        {items.length === 0 ? (
          <EmptyState title="You're all caught up" description="No notifications to display." />
        ) : (
          items.map((n: any) => (
            <Card key={n.id} className="flex items-center justify-between p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{n.title}</p>
                  {!n.is_read && <Badge variant="info">Unread</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.message}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(n.created_at).toLocaleString()}
              </span>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
