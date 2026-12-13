import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

export function ExpensesPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);
  const memberships = useAuthStore((s) => s.memberships);
  const user = useAuthStore((s) => s.user);
  const activeMembership = memberships.find((m) => m.organization_id === orgId);
  const canApprove =
    Boolean(user?.is_super_admin) ||
    activeMembership?.role_name === "HR_ADMIN" ||
    activeMembership?.role_name === "MANAGER" ||
    activeMembership?.role_name === "SUPER_ADMIN";

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("travel");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");

  const { data: claims = [] } = useQuery({
    queryKey: ["expenses", orgId],
    queryFn: async () => (await api.get("/expenses")).data,
    enabled: Boolean(orgId),
  });

  const submitMut = useMutation({
    mutationFn: () =>
      api.post("/expenses", {
        title,
        category,
        amount: Number(amount),
        currency,
        expense_date: expenseDate,
        description: description || undefined,
      }),
    onSuccess: () => {
      setTitle("");
      setAmount("");
      setDescription("");
      pushToast("Expense claim submitted", "success");
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "approve" | "reject" | "cancel" }) =>
      api.post(`/expenses/${id}/${action}`, action === "cancel" ? undefined : {}),
    onSuccess: () => {
      pushToast("Expense status updated", "success");
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
    onError: (e) => pushToast(getApiErrorMessage(e), "error"),
  });

  const statusVariant = (status: string) => {
    if (status === "approved") return "success";
    if (status === "rejected" || status === "cancelled") return "danger";
    return "warning";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Expenses &amp; Reimbursements</h1>
        <p className="text-xs text-muted-foreground">
          Submit business expense claims and manage reimbursement approvals.
        </p>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold">Submit Expense Claim</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Input aria-label="Expense title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (e.g. Client lunch)" />
          <Select aria-label="Expense category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="travel">Travel</option>
            <option value="meals">Meals</option>
            <option value="software">Software</option>
            <option value="equipment">Equipment</option>
            <option value="office">Office</option>
            <option value="general">General</option>
          </Select>
          <Input aria-label="Expense amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
          <Select aria-label="Expense currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="USD">USD</option>
            <option value="INR">INR</option>
            <option value="GBP">GBP</option>
            <option value="EUR">EUR</option>
            <option value="SGD">SGD</option>
          </Select>
          <Input aria-label="Expense date" type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
          <Button
            onClick={() => submitMut.mutate()}
            disabled={submitMut.isPending || !title.trim() || !amount}
          >
            {submitMut.isPending ? "Submitting..." : "Submit Claim"}
          </Button>
        </div>
        <div className="mt-3">
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description or receipt note"
          />
        </div>
      </Card>

      {claims.length === 0 ? (
        <EmptyState title="No expense claims yet" description="Submit a claim above to track reimbursements." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Employee</th>
                <th className="p-3 font-medium">Title</th>
                <th className="p-3 font-medium">Category</th>
                <th className="p-3 font-medium">Amount</th>
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {claims.map((c: any) => (
                <tr key={c.id}>
                  <td className="p-3">
                    <p className="font-medium">{c.employee_name}</p>
                    <p className="text-xs text-muted-foreground">{c.employee_code}</p>
                  </td>
                  <td className="p-3">
                    <p className="font-medium">{c.title}</p>
                    {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
                  </td>
                  <td className="p-3 text-xs capitalize">{c.category}</td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {c.currency} {Number(c.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{c.expense_date}</td>
                  <td className="p-3">
                    <Badge variant={statusVariant(c.status)}>{c.status}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    {c.status === "pending" && (
                      <div className="flex justify-end gap-1.5">
                        {canApprove && (
                          <>
                            <Button
                              variant="outline"
                              className="px-2.5 py-1 text-xs"
                              onClick={() => reviewMut.mutate({ id: c.id, action: "approve" })}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="outline"
                              className="px-2.5 py-1 text-xs"
                              onClick={() => reviewMut.mutate({ id: c.id, action: "reject" })}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          className="px-2.5 py-1 text-xs"
                          onClick={() => reviewMut.mutate({ id: c.id, action: "cancel" })}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
