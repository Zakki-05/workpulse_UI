import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Plus, Upload } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Card, EmptyState, Input, Skeleton } from "@/components/ui/primitives";

export function EmployeesPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [showAdd, setShowAdd] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);

  const { data, isLoading } = useQuery({
    queryKey: ["employees", orgId, search],
    queryFn: async () =>
      (await api.get("/employees", { params: { search: search || undefined, page_size: 50 } })).data,
    enabled: Boolean(orgId),
  });

  const addMut = useMutation({
    mutationFn: () => api.post("/employees", { full_name: fullName, email, designation }),
    onSuccess: () => {
      pushToast("Employee added", "success");
      setFullName("");
      setEmail("");
      setDesignation("");
      setShowAdd(false);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
    onError: (err) => pushToast(getApiErrorMessage(err), "error"),
  });

  const handleCsvUpload = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await api.post("/employees/import", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      pushToast(`Imported ${res.data.created_count} employees`, "success");
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    } catch (err) {
      pushToast(getApiErrorMessage(err), "error");
    }
  };

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold">Employees</h1>
          <p className="text-sm text-muted-foreground">
            Manage organization directory, roles, and bulk CSV imports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search name, email, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-muted">
            <Upload className="h-4 w-4" /> CSV Import
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleCsvUpload(e.target.files[0])}
            />
          </label>
          <Button onClick={() => setShowAdd((s) => !s)}>
            <Plus className="h-4 w-4" /> Add Employee
          </Button>
        </div>
      </div>

      {showAdd && (
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">New Employee</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <Input
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              placeholder="Designation"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            />
            <Button onClick={() => addMut.mutate()} disabled={addMut.isPending}>
              Save Employee
            </Button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No employees found"
              description="Add an employee or import a CSV file to populate your directory."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((emp: any) => (
                  <tr key={emp.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs">{emp.employee_code}</td>
                    <td className="px-4 py-3 font-medium">{emp.full_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{emp.email}</td>
                    <td className="px-4 py-3">{emp.designation || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={emp.employment_status === "active" ? "success" : "default"}>
                        {emp.employment_status}
                      </Badge>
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
