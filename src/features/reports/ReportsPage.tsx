import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Input } from "@/components/ui/primitives";
import { DataTable, type Column } from "@/components/ui/DataTable";

interface WorkHoursRow {
  employee_id: string;
  employee_code: string;
  full_name: string;
  days_worked: number;
  total_work_hours: number;
  total_break_hours: number;
  total_overtime_hours: number;
  billable_hours: number;
}

export function ReportsPage() {
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const pushToast = useToastStore((s) => s.push);
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));

  const { data: rows = [], isLoading, isError, error, refetch } = useQuery<WorkHoursRow[]>({
    queryKey: ["reports-work-hours", orgId, startDate, endDate],
    queryFn: async () =>
      (await api.get("/reports/work-hours", { params: { start_date: startDate, end_date: endDate } }))
        .data,
    enabled: Boolean(orgId),
  });

  const handleExport = async (format: "csv" | "excel" | "pdf") => {
    try {
      const res = await api.get("/reports/export", {
        params: { report_type: "work_hours", format, start_date: startDate, end_date: endDate },
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `work_hours.${format === "excel" ? "xlsx" : format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      pushToast(getApiErrorMessage(err, "Export failed"), "error");
    }
  };

  const columns: Column<WorkHoursRow>[] = [
    {
      key: "code",
      header: "Code",
      render: (r) => <span className="font-mono text-xs text-muted-foreground">{r.employee_code}</span>,
    },
    { key: "name", header: "Employee", render: (r) => <span className="font-medium">{r.full_name}</span> },
    { key: "days", header: "Days", render: (r) => <span className="font-mono tabular-nums">{r.days_worked}</span> },
    { key: "work", header: "Work Hours", render: (r) => <span className="font-mono tabular-nums">{r.total_work_hours}h</span> },
    { key: "break", header: "Break Hours", render: (r) => <span className="font-mono tabular-nums">{r.total_break_hours}h</span> },
    { key: "ot", header: "Overtime", render: (r) => <span className="font-mono tabular-nums">{r.total_overtime_hours}h</span> },
    { key: "billable", header: "Billable", render: (r) => <span className="font-mono tabular-nums">{r.billable_hours}h</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Reports &amp; Analytics</h1>
          <p className="text-xs text-muted-foreground">
            Export payroll-ready attendance, work-hour, and overtime reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-36" />
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-36" />
          <Button variant="outline" onClick={() => handleExport("csv")}>
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport("excel")}>
            <Download className="h-3.5 w-3.5" /> Excel
          </Button>
          <Button variant="primary" onClick={() => handleExport("pdf")}>
            <Download className="h-3.5 w-3.5" /> PDF
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        rowKey={(r) => r.employee_id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getApiErrorMessage(error, "Could not load work-hours report.")}
        onRetry={() => refetch()}
        emptyTitle="No report data"
        emptyDescription="No completed attendance records in the selected range."
      />
    </div>
  );
}
