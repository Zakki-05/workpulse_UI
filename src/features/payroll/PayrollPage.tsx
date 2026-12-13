import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

type TabKey = "runs" | "salaries" | "payslips";

export function PayrollPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const memberships = useAuthStore((s) => s.memberships);
  const user = useAuthStore((s) => s.user);
  const activeMembership = memberships.find((m) => m.organization_id === orgId);
  const canManage =
    Boolean(user?.is_super_admin) || activeMembership?.role_name === "HR_ADMIN" || activeMembership?.role_name === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>(canManage ? "runs" : "payslips");

  // Salary form state
  const [employeeId, setEmployeeId] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [baseSalary, setBaseSalary] = useState("5000");
  const [allowances, setAllowances] = useState("500");
  const [deductions, setDeductions] = useState("200");
  const [taxRate, setTaxRate] = useState("10");
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));

  // Payroll run form state
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().slice(0, 10);
  const [runTitle, setRunTitle] = useState(
    `${today.toLocaleString("en-US", { month: "long" })} ${today.getFullYear()} Payroll`
  );
  const [periodStart, setPeriodStart] = useState(firstDay);
  const [periodEnd, setPeriodEnd] = useState(lastDay);

  const { data: employeesData } = useQuery({
    queryKey: ["employees-list-payroll", orgId],
    queryFn: async () => (await api.get("/employees", { params: { page_size: 100 } })).data,
    enabled: Boolean(orgId) && canManage,
  });

  const { data: salaries = [] } = useQuery({
    queryKey: ["payroll-salaries", orgId],
    queryFn: async () => (await api.get("/payroll/salaries")).data,
    enabled: Boolean(orgId),
  });

  const { data: runs = [] } = useQuery({
    queryKey: ["payroll-runs", orgId],
    queryFn: async () => (await api.get("/payroll/runs")).data,
    enabled: Boolean(orgId),
  });

  const { data: payslips = [] } = useQuery({
    queryKey: ["payroll-payslips", orgId],
    queryFn: async () => (await api.get("/payroll/payslips")).data,
    enabled: Boolean(orgId),
  });

  const employees = employeesData?.items ?? [];

  const upsertSalaryMut = useMutation({
    mutationFn: () =>
      api.post("/payroll/salaries", {
        employee_id: employeeId || employees[0]?.id,
        currency,
        base_salary: Number(baseSalary),
        allowances: Number(allowances),
        deductions: Number(deductions),
        tax_rate_percent: Number(taxRate),
        effective_from: effectiveFrom,
        pay_frequency: "monthly",
      }),
    onSuccess: () => {
      pushToast("Salary structure saved", "success");
      queryClient.invalidateQueries({ queryKey: ["payroll-salaries"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const createRunMut = useMutation({
    mutationFn: () =>
      api.post("/payroll/runs", {
        title: runTitle,
        period_start: periodStart,
        period_end: periodEnd,
        currency,
      }),
    onSuccess: () => {
      pushToast("Payroll run generated with payslips", "success");
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] });
      queryClient.invalidateQueries({ queryKey: ["payroll-payslips"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const finalizeRunMut = useMutation({
    mutationFn: (runId: string) => api.post(`/payroll/runs/${runId}/finalize`),
    onSuccess: () => {
      pushToast("Payroll run marked as paid", "success");
      queryClient.invalidateQueries({ queryKey: ["payroll-runs"] });
      queryClient.invalidateQueries({ queryKey: ["payroll-payslips"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const fmt = (val: number, cur = "USD") => `${cur} ${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Payroll</h1>
          <p className="text-xs text-muted-foreground">
            Manage employee compensation, generate payroll cycles, and review payslips.
          </p>
        </div>

        <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
          {([
            ["runs", "Payroll Runs"],
            ["salaries", "Salary Structures"],
            ["payslips", "Payslips"],
          ] as [TabKey, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition ${
                tab === key ? "bg-primary/15 text-primary-hover" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Payroll Runs Tab */}
      {tab === "runs" && (
        <div className="space-y-6">
          {canManage && (
            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold">Generate New Payroll Run</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <Input aria-label="Payroll run title" value={runTitle} onChange={(e) => setRunTitle(e.target.value)} placeholder="Run title" />
                <Input aria-label="Payroll period start" type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} />
                <Input aria-label="Payroll period end" type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
                <Select aria-label="Payroll currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                  <option value="SGD">SGD</option>
                </Select>
                <Button onClick={() => createRunMut.mutate()} disabled={createRunMut.isPending}>
                  {createRunMut.isPending ? "Generating..." : "Run Payroll"}
                </Button>
              </div>
            </Card>
          )}

          {runs.length === 0 ? (
            <EmptyState title="No payroll runs yet" description="Add salary structures and generate your first payroll run." />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th className="p-3 font-medium">Title</th>
                    <th className="p-3 font-medium">Period</th>
                    <th className="p-3 font-medium">Employees</th>
                    <th className="p-3 font-medium">Gross</th>
                    <th className="p-3 font-medium">Deductions & Tax</th>
                    <th className="p-3 font-medium">Net Pay</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {runs.map((r: any) => (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.title}</td>
                      <td className="p-3 text-xs text-muted-foreground">{r.period_start} → {r.period_end}</td>
                      <td className="p-3">{r.employee_count}</td>
                      <td className="p-3 font-mono text-xs">{fmt(r.total_gross, r.currency)}</td>
                      <td className="p-3 font-mono text-xs">{fmt(r.total_deductions, r.currency)}</td>
                      <td className="p-3 font-mono text-xs font-semibold">{fmt(r.total_net, r.currency)}</td>
                      <td className="p-3">
                        <Badge variant={r.status === "paid" ? "success" : "warning"}>{r.status}</Badge>
                      </td>
                      <td className="p-3 text-right">
                        {canManage && r.status !== "paid" && (
                          <Button
                            variant="outline"
                            className="px-2.5 py-1 text-xs"
                            onClick={() => finalizeRunMut.mutate(r.id)}
                            disabled={finalizeRunMut.isPending}
                          >
                            Mark Paid
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}

      {/* Salary Structures Tab */}
      {tab === "salaries" && (
        <div className="space-y-6">
          {canManage && (
            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold">Set / Update Employee Salary Structure</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Select value={employeeId || employees[0]?.id || ""} onChange={(e) => setEmployeeId(e.target.value)}>
                  {employees.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.employee_code} — {emp.full_name}
                    </option>
                  ))}
                </Select>
                <Input type="number" value={baseSalary} onChange={(e) => setBaseSalary(e.target.value)} placeholder="Base salary" />
                <Input type="number" value={allowances} onChange={(e) => setAllowances(e.target.value)} placeholder="Allowances" />
                <Input type="number" value={deductions} onChange={(e) => setDeductions(e.target.value)} placeholder="Deductions" />
                <Input type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} placeholder="Tax %" />
                <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                  <option value="SGD">SGD</option>
                </Select>
                <Input type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} />
                <Button onClick={() => upsertSalaryMut.mutate()} disabled={upsertSalaryMut.isPending || employees.length === 0}>
                  {upsertSalaryMut.isPending ? "Saving..." : "Save Salary"}
                </Button>
              </div>
            </Card>
          )}

          {salaries.length === 0 ? (
            <EmptyState title="No salary structures" description="Configure base salaries for employees to enable payroll runs." />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th className="p-3 font-medium">Employee</th>
                    <th className="p-3 font-medium">Base</th>
                    <th className="p-3 font-medium">Allowances</th>
                    <th className="p-3 font-medium">Deductions</th>
                    <th className="p-3 font-medium">Tax %</th>
                    <th className="p-3 font-medium">Effective From</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {salaries.map((s: any) => (
                    <tr key={s.id}>
                      <td className="p-3">
                        <p className="font-medium">{s.employee_name}</p>
                        <p className="text-xs text-muted-foreground">{s.employee_code}</p>
                      </td>
                      <td className="p-3 font-mono text-xs">{fmt(s.base_salary, s.currency)}</td>
                      <td className="p-3 font-mono text-xs">{fmt(s.allowances, s.currency)}</td>
                      <td className="p-3 font-mono text-xs">{fmt(s.deductions, s.currency)}</td>
                      <td className="p-3 text-xs">{s.tax_rate_percent}%</td>
                      <td className="p-3 text-xs text-muted-foreground">{s.effective_from}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}

      {/* Payslips Tab */}
      {tab === "payslips" && (
        payslips.length === 0 ? (
          <EmptyState title="No payslips generated" description="Payslips appear here once a payroll run is created." />
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th className="p-3 font-medium">Employee</th>
                  <th className="p-3 font-medium">Payroll Run</th>
                  <th className="p-3 font-medium">Gross</th>
                  <th className="p-3 font-medium">Deductions</th>
                  <th className="p-3 font-medium">Tax</th>
                  <th className="p-3 font-medium">Net Pay</th>
                  <th className="p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payslips.map((p: any) => (
                  <tr key={p.id}>
                    <td className="p-3">
                      <p className="font-medium">{p.employee_name}</p>
                      <p className="text-xs text-muted-foreground">{p.employee_code}</p>
                    </td>
                    <td className="p-3 text-xs">{p.run_title}</td>
                    <td className="p-3 font-mono text-xs">{fmt(p.gross_pay, p.currency)}</td>
                    <td className="p-3 font-mono text-xs">{fmt(p.deductions, p.currency)}</td>
                    <td className="p-3 font-mono text-xs">{fmt(p.tax_amount, p.currency)}</td>
                    <td className="p-3 font-mono text-xs font-semibold">{fmt(p.net_pay, p.currency)}</td>
                    <td className="p-3">
                      <Badge variant={p.status === "paid" ? "success" : "warning"}>{p.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )
      )}
    </div>
  );
}
