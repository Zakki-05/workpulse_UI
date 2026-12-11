import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input, Skeleton } from "@/components/ui/primitives";

export function TimesheetsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [refDate, setRefDate] = useState(new Date().toISOString().slice(0, 10));

  const { data, isLoading } = useQuery({
    queryKey: ["timesheets", orgId],
    queryFn: async () => (await api.get("/timesheets")).data,
    enabled: Boolean(orgId),
  });

  const generateMut = useMutation({
    mutationFn: () =>
      api.post("/timesheets/generate", { period_type: "weekly", reference_date: refDate }),
    onSuccess: () => {
      pushToast("Weekly timesheet generated", "success");
      queryClient.invalidateQueries({ queryKey: ["timesheets"] });
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const actionMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "submit" | "approve" | "lock" }) =>
      api.post(`/timesheets/${id}/${action}`),
    onSuccess: () => {
      pushToast("Timesheet updated", "success");
      queryClient.invalidateQueries({ queryKey: ["timesheets"] });
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const downloadExport = async (id: string, format: "excel" | "pdf") => {
    try {
      const res = await api.get(`/timesheets/${id}/export`, {
        params: { format },
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `timesheet.${format === "excel" ? "xlsx" : "pdf"}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      pushToast(getApiErrorMessage(err, "Export failed"), "error");
    }
  };

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Timesheets</h1>
          <p className="text-sm text-muted-foreground">
            Generate, submit, approve, lock, and export verified timesheets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={refDate}
            onChange={(e) => setRefDate(e.target.value)}
            className="w-40"
          />
          <Button onClick={() => generateMut.mutate()} disabled={generateMut.isPending}>
            Generate Weekly
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No timesheets yet"
              description="Generate a weekly timesheet from your verified attendance logs."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Regular</th>
                  <th className="px-4 py-3">Overtime</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((ts: any) => (
                  <tr key={ts.id}>
                    <td className="px-4 py-3 font-medium">
                      {ts.start_date} → {ts.end_date}
                    </td>
                    <td className="px-4 py-3">{(ts.total_regular_minutes / 60).toFixed(2)}h</td>
                    <td className="px-4 py-3">{(ts.total_overtime_minutes / 60).toFixed(2)}h</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          ts.status === "approved" || ts.status === "locked"
                            ? "success"
                            : ts.status === "rejected"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {ts.status}
                      </Badge>
                    </td>
                    <td className="flex flex-wrap gap-2 px-4 py-3">
                      {ts.status === "draft" && (
                        <Button
                          variant="outline"
                          onClick={() => actionMut.mutate({ id: ts.id, action: "submit" })}
                        >
                          Submit
                        </Button>
                      )}
                      {ts.status === "submitted" && (
                        <Button
                          variant="primary"
                          onClick={() => actionMut.mutate({ id: ts.id, action: "approve" })}
                        >
                          Approve
                        </Button>
                      )}
                      {ts.status === "approved" && (
                        <Button
                          variant="secondary"
                          onClick={() => actionMut.mutate({ id: ts.id, action: "lock" })}
                        >
                          Lock
                        </Button>
                      )}
                      <Button variant="ghost" onClick={() => downloadExport(ts.id, "excel")}>
                        <Download className="h-3.5 w-3.5" /> XLSX
                      </Button>
                      <Button variant="ghost" onClick={() => downloadExport(ts.id, "pdf")}>
                        <Download className="h-3.5 w-3.5" /> PDF
                      </Button>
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
