import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Card, EmptyState, Input } from "@/components/ui/primitives";

export function ReportsPage() {
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const pushToast = useToastStore((s) => s.push);
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));

  const { data: rows = [] } = useQuery({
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Reports &amp; Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Export payroll-ready attendance, work-hour, and overtime reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-36" />
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-36" />
          <Button variant="outline" onClick={() => handleExport("csv")}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport("excel")}>
            <Download className="h-4 w-4" /> Excel
          </Button>
          <Button variant="primary" onClick={() => handleExport("pdf")}>
            <Download className="h-4 w-4" /> PDF
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No report data" description="No completed attendance records in the selected range." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Work Hours</th>
                  <th className="px-4 py-3">Break Hours</th>
                  <th className="px-4 py-3">Overtime</th>
                  <th className="px-4 py-3">Billable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r: any) => (
                  <tr key={r.employee_id}>
                    <td className="px-4 py-3 font-mono text-xs">{r.employee_code}</td>
                    <td className="px-4 py-3 font-medium">{r.full_name}</td>
                    <td className="px-4 py-3">{r.days_worked}</td>
                    <td className="px-4 py-3">{r.total_work_hours}h</td>
                    <td className="px-4 py-3">{r.total_break_hours}h</td>
                    <td className="px-4 py-3">{r.total_overtime_hours}h</td>
                    <td className="px-4 py-3">{r.billable_hours}h</td>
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
