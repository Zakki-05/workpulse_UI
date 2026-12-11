import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

export function LeavesPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);

  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");

  const { data: leaveTypes = [] } = useQuery({
    queryKey: ["leave-types", orgId],
    queryFn: async () => (await api.get("/leaves/types")).data,
    enabled: Boolean(orgId),
  });

  const { data: balances = [] } = useQuery({
    queryKey: ["leave-balances", orgId],
    queryFn: async () => (await api.get("/leaves/balances")).data,
    enabled: Boolean(orgId),
    retry: false,
  });

  const { data: leavesData } = useQuery({
    queryKey: ["leaves", orgId],
    queryFn: async () => (await api.get("/leaves")).data,
    enabled: Boolean(orgId),
  });

  const applyMut = useMutation({
    mutationFn: () =>
      api.post("/leaves", {
        leave_type_id: leaveTypeId || leaveTypes[0]?.id,
        start_date: startDate,
        end_date: endDate,
        reason,
      }),
    onSuccess: () => {
      setReason("");
      pushToast("Leave application submitted", "success");
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      queryClient.invalidateQueries({ queryKey: ["leave-balances"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "approve" | "reject" | "cancel" }) =>
      api.post(`/leaves/${id}/${action}`, action === "cancel" ? undefined : {}),
    onSuccess: () => {
      pushToast("Leave status updated", "success");
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
      queryClient.invalidateQueries({ queryKey: ["leave-balances"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const leaves = leavesData?.items ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Leave Management</h1>
        <p className="text-sm text-muted-foreground">
          Track leave balances, submit requests, and manage approvals.
        </p>
      </div>

      {balances.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-4">
          {balances.map((b: any) => (
            <Card key={b.id} className="p-4">
              <p className="text-xs text-muted-foreground">Year {b.year}</p>
              <p className="mt-1 text-xl font-bold">{b.available_days} days left</p>
              <p className="text-xs text-muted-foreground">
                Used: {b.used_days} · Pending: {b.pending_days}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold">Apply for Leave</h2>
        <div className="grid gap-3 sm:grid-cols-5">
          <Select value={leaveTypeId} onChange={(e) => setLeaveTypeId(e.target.value)}>
            <option value="">Select category</option>
            {leaveTypes.map((lt: any) => (
              <option key={lt.id} value={lt.id}>
                {lt.name} ({lt.default_days_per_year}d)
              </option>
            ))}
          </Select>
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          <Input placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button onClick={() => applyMut.mutate()} disabled={!reason.trim() || leaveTypes.length === 0}>
            Apply
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {leaves.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No leave requests" description="Submitted leave requests will appear here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {leaves.map((l: any) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-medium">
                      {l.start_date} → {l.end_date}
                    </td>
                    <td className="px-4 py-3">{l.total_days}</td>
                    <td className="px-4 py-3 text-muted-foreground">{l.reason}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          l.status === "approved"
                            ? "success"
                            : l.status === "rejected"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {l.status}
                      </Badge>
                    </td>
                    <td className="flex gap-2 px-4 py-3">
                      {l.status === "pending" && (
                        <>
                          <Button variant="primary" onClick={() => reviewMut.mutate({ id: l.id, action: "approve" })}>
                            Approve
                          </Button>
                          <Button variant="danger" onClick={() => reviewMut.mutate({ id: l.id, action: "reject" })}>
                            Reject
                          </Button>
                          <Button variant="outline" onClick={() => reviewMut.mutate({ id: l.id, action: "cancel" })}>
                            Cancel
                          </Button>
                        </>
                      )}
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
