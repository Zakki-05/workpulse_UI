import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const memberships = useAuthStore((s) => s.memberships);
  const user = useAuthStore((s) => s.user);
  const activeMembership = memberships.find((m) => m.organization_id === orgId);
  const canPost =
    Boolean(user?.is_super_admin) ||
    activeMembership?.role_name === "SUPER_ADMIN" ||
    activeMembership?.role_name === "HR_ADMIN" ||
    activeMembership?.role_name === "MANAGER";

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("announcement");
  const [target, setTarget] = useState<"all" | "admins" | "employee">("all");
  const [recipientEmployeeId, setRecipientEmployeeId] = useState("");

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

  const { data: employeesData } = useQuery({
    queryKey: ["employees-list-notif", orgId],
    queryFn: async () => (await api.get("/employees", { params: { page_size: 100 } })).data,
    enabled: Boolean(orgId) && canPost && target === "employee",
  });

  const employees = (employeesData?.items ?? []).filter((e: any) => Boolean(e.user_id));

  const sendMut = useMutation({
    mutationFn: () =>
      api.post("/notifications/send", {
        title: title.trim(),
        message: message.trim(),
        category,
        target,
        recipient_employee_id:
          target === "employee" ? recipientEmployeeId || employees[0]?.id : undefined,
      }),
    onSuccess: (res) => {
      const count = res.data?.sent_count ?? 1;
      setTitle("");
      setMessage("");
      pushToast(`Notification sent to ${count} recipient${count === 1 ? "" : "s"}`, "success");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const markReadMut = useMutation({
    mutationFn: (id: string) => api.post(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-unread-count"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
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
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {canPost
              ? "Post announcements to your team and manage real-time alerts."
              : "View company announcements and manage alert preferences."}
          </p>
        </div>
        <Button variant="outline" onClick={() => markAllMut.mutate()}>
          Mark All Read
        </Button>
      </div>

      {canPost && (
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Post Notification</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g. Holiday Notice)"
            />
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="announcement">Announcement</option>
              <option value="attendance">Attendance</option>
              <option value="leave">Leave</option>
              <option value="timesheet">Timesheet</option>
              <option value="payroll">Payroll</option>
              <option value="expense">Expense</option>
            </Select>
            <Select
              value={target}
              onChange={(e) => setTarget(e.target.value as "all" | "admins" | "employee")}
            >
              <option value="all">All Employees</option>
              <option value="admins">Admins &amp; Managers</option>
              <option value="employee">Specific Employee</option>
            </Select>
            {target === "employee" ? (
              <Select
                value={recipientEmployeeId || employees[0]?.id || ""}
                onChange={(e) => setRecipientEmployeeId(e.target.value)}
              >
                {employees.length === 0 ? (
                  <option value="">No employees with login</option>
                ) : (
                  employees.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.employee_code} — {emp.full_name}
                    </option>
                  ))
                )}
              </Select>
            ) : (
              <Button
                onClick={() => sendMut.mutate()}
                disabled={sendMut.isPending || !title.trim() || !message.trim()}
              >
                {sendMut.isPending ? "Sending..." : "Send Notification"}
              </Button>
            )}
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Input
              className="flex-1"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your notification message..."
            />
            {target === "employee" && (
              <Button
                onClick={() => sendMut.mutate()}
                disabled={
                  sendMut.isPending || !title.trim() || !message.trim() || employees.length === 0
                }
              >
                {sendMut.isPending ? "Sending..." : "Send Notification"}
              </Button>
            )}
          </div>
        </Card>
      )}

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
            <Card key={n.id} className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{n.title}</p>
                  <Badge variant="default">{n.category}</Badge>
                  {!n.is_read && <Badge variant="info">Unread</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.message}</p>
                {n.payload?.sender_name && (
                  <p className="mt-1 text-[11px] text-subtle">
                    From {n.payload.sender_name} ({n.payload.sender_role})
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-3">
                <span className="text-xs text-muted-foreground">
                  {new Date(n.created_at).toLocaleString()}
                </span>
                {!n.is_read && (
                  <Button
                    variant="outline"
                    className="px-2.5 py-1 text-xs"
                    onClick={() => markReadMut.mutate(n.id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
