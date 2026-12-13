import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Plus, Upload } from "lucide-react";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";

interface EmployeeRow {
  id: string;
  employee_code: string;
  full_name: string;
  email: string;
  designation: string | null;
  employment_status: string;
}

export function EmployeesPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const orgId = useAuthStore((s) => s.activeOrganizationId);

  const { data, isLoading, isError, error, refetch } = useQuery({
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
      setDrawerOpen(false);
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

  const columns: Column<EmployeeRow>[] = [
    {
      key: "code",
      header: "Code",
      render: (e) => <span className="font-mono text-xs text-muted-foreground">{e.employee_code}</span>,
    },
    {
      key: "name",
      header: "Name",
      render: (e) => <span className="font-medium">{e.full_name}</span>,
    },
    {
      key: "email",
      header: "Email",
      render: (e) => <span className="text-muted-foreground">{e.email}</span>,
    },
    {
      key: "designation",
      header: "Designation",
      render: (e) => <span>{e.designation || "—"}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (e) => (
        <Badge variant={e.employment_status === "active" ? "success" : "default"}>
          {e.employment_status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Employees</h1>
          <p className="text-xs text-muted-foreground">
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
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-[13px] font-medium hover:bg-muted">
            <Upload className="h-3.5 w-3.5" /> CSV Import
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleCsvUpload(e.target.files[0])}
            />
          </label>
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add Employee
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        rowKey={(e) => e.id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getApiErrorMessage(error, "Could not load employees.")}
        onRetry={() => refetch()}
        emptyTitle="No employees found"
        emptyDescription="Add an employee or import a CSV file to populate your directory."
        emptyAction={
          <Button onClick={() => setDrawerOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Add First Employee
          </Button>
        }
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Add Employee"
        description="Create a new employee profile in your organization."
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="emp-full-name" className="mb-1 block text-xs font-medium text-muted-foreground">Full Name</label>
            <Input id="emp-full-name" placeholder="Jane Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="emp-email" className="mb-1 block text-xs font-medium text-muted-foreground">Email</label>
            <Input
              id="emp-email"
              type="email"
              placeholder="jane@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="emp-designation" className="mb-1 block text-xs font-medium text-muted-foreground">
              Designation
            </label>
            <Input
              id="emp-designation"
              placeholder="Software Engineer"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            onClick={() => addMut.mutate()}
            disabled={addMut.isPending || !fullName.trim() || !email.trim()}
          >
            {addMut.isPending ? "Saving..." : "Save Employee"}
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
