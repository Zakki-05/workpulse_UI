import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Card, ErrorState, Select, SkeletonLoader } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";

export function TimeTrackingPage() {
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");

  const { data: summary, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["time-summary", orgId, period],
    queryFn: async () => (await api.get("/time-tracking/summary", { params: { period } })).data,
    enabled: Boolean(orgId),
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Time Tracking</h1>
          <p className="text-xs text-muted-foreground">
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
        <Card>
          <SkeletonLoader rows={5} />
        </Card>
      ) : isError ? (
        <ErrorState
          message={getApiErrorMessage(error, "Could not load time tracking summary.")}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Work"
              value={`${((summary?.total_work_minutes ?? 0) / 60).toFixed(2)}h`}
            />
            <StatCard label="Total Breaks" value={`${summary?.total_break_minutes ?? 0}m`} />
            <StatCard
              label="Overtime"
              value={`${((summary?.overtime_minutes ?? 0) / 60).toFixed(2)}h`}
            />
            <StatCard
              label="Billable"
              value={`${((summary?.billable_minutes ?? 0) / 60).toFixed(2)}h`}
            />
          </div>

          <Card interactive className="p-5">
            <h2 className="mb-4 text-sm font-semibold tracking-tight">
              Daily Breakdown ({summary?.start_date} → {summary?.end_date})
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.daily_breakdown ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--wp-border-hairline)" />
                  <XAxis dataKey="work_date" tick={{ fontSize: 11, fill: "var(--wp-text-secondary)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--wp-text-secondary)" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--wp-bg-surface)",
                      borderColor: "var(--wp-border-hairline)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="work_minutes" name="Work (min)" fill="var(--wp-accent)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="overtime_minutes" name="OT (min)" fill="var(--wp-warning)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
