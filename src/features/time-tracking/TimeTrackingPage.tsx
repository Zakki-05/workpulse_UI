import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Card, Select, Skeleton } from "@/components/ui/primitives";

export function TimeTrackingPage() {
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");

  const { data: summary, isLoading } = useQuery({
    queryKey: ["time-summary", orgId, period],
    queryFn: async () => (await api.get("/time-tracking/summary", { params: { period } })).data,
    enabled: Boolean(orgId),
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Time Tracking</h1>
          <p className="text-sm text-muted-foreground">
            Server-calculated working hours, breaks, billable time, and overtime.
          </p>
        </div>
        <Select
          value={period}
          onChange={(e) => setPeriod(e.target.value as "daily" | "weekly" | "monthly")}
          className="w-36"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Total Work</p>
              <p className="mt-1 text-2xl font-bold">
                {((summary?.total_work_minutes ?? 0) / 60).toFixed(2)}h
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Total Breaks</p>
              <p className="mt-1 text-2xl font-bold">{summary?.total_break_minutes ?? 0}m</p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Overtime</p>
              <p className="mt-1 text-2xl font-bold">
                {((summary?.overtime_minutes ?? 0) / 60).toFixed(2)}h
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Billable</p>
              <p className="mt-1 text-2xl font-bold">
                {((summary?.billable_minutes ?? 0) / 60).toFixed(2)}h
              </p>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold">
              Daily Breakdown ({summary?.start_date} → {summary?.end_date})
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.daily_breakdown ?? []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="work_date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="work_minutes" name="Work (min)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="overtime_minutes" name="OT (min)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
