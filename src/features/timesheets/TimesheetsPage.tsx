import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { DataTable, type Column } from "@/components/ui/DataTable";

interface TimesheetRow {
  id: string;
  start_date: string;
  end_date: string;
  total_regular_minutes: number;
  total_overtime_minutes: number;
  status: string;
}

export function TimesheetsPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [refDate, setRefDate] = useState(new Date().toISOString().slice(0, 10));

  const { data, isLoading, isError, error, refetch } = useQuery({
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

  const columns: Column<TimesheetRow>[] = [
    {
      key: "period",
      header: "Period",
      render: (ts) => (
        <span className="font-mono font-medium tabular-nums">
          {ts.start_date} → {ts.end_date}
        </span>
      ),
    },
    {
      key: "regular",
      header: "Regular",
      render: (ts) => (
        <span className="font-mono tabular-nums">
          {(ts.total_regular_minutes / 60).toFixed(2)}h
        </span>
      ),
    },
    {
      key: "overtime",
      header: "Overtime",
      render: (ts) => (
        <span className="font-mono tabular-nums">
          {(ts.total_overtime_minutes / 60).toFixed(2)}h
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (ts) => (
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
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (ts) => (
        <div className="flex flex-wrap gap-2">
          {ts.status === "draft" && (
            <Button variant="outline" onClick={() => actionMut.mutate({ id: ts.id, action: "submit" })}>
              Submit
            </Button>
          )}
          {ts.status === "submitted" && (
            <Button variant="primary" onClick={() => actionMut.mutate({ id: ts.id, action: "approve" })}>
              Approve
            </Button>
          )}
          {ts.status === "approved" && (
            <Button variant="secondary" onClick={() => actionMut.mutate({ id: ts.id, action: "lock" })}>
              Lock
            </Button>
          )}
          <Button variant="ghost" onClick={() => downloadExport(ts.id, "excel")}>
            <Download className="h-3.5 w-3.5" /> XLSX
          </Button>
          <Button variant="ghost" onClick={() => downloadExport(ts.id, "pdf")}>
            <Download className="h-3.5 w-3.5" /> PDF
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Timesheets</h1>
          <p className="text-xs text-muted-foreground">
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

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        rowKey={(ts) => ts.id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getApiErrorMessage(error, "Could not load timesheets.")}
        onRetry={() => refetch()}
        emptyTitle="No timesheets yet"
        emptyDescription="Generate a weekly timesheet from your verified attendance logs."
      />
    </div>
  );
}
