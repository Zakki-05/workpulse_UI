import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { api, getApiErrorMessage } from "@/lib/api";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Card, Input } from "@/components/ui/primitives";

const registerSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[a-z]/, "Must include a lowercase letter")
    .regex(/[0-9]/, "Must include a digit"),
  organization_name: z.string().min(2, "Organization name is required"),
  organization_timezone: z.string().min(2),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const pushToast = useToastStore((s) => s.push);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      organization_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    try {
      await api.post("/auth/register", values);
      pushToast("Account & organization created! Please sign in.", "success");
      navigate("/login");
    } catch (err) {
      pushToast(getApiErrorMessage(err, "Registration failed"), "error");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 obsidian-radial-glow">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-lg font-semibold tracking-tight">Create your WorkPulse workspace</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Set up your organization and administrator account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Full Name</label>
            <Input placeholder="Jane Doe" {...register("full_name")} />
            {errors.full_name && (
              <p className="mt-1 text-xs text-danger">{errors.full_name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Work Email</label>
            <Input type="email" placeholder="jane@acme.com" {...register("email")} />
            {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Password</label>
            <Input
              type="password"
              placeholder="Min 8 chars, upper, lower, digit"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Organization Name
            </label>
            <Input placeholder="Acme Corp" {...register("organization_name")} />
            {errors.organization_name && (
              <p className="mt-1 text-xs text-danger">{errors.organization_name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Organization Timezone
            </label>
            <Input {...register("organization_timezone")} />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Creating workspace..." : "Create Workspace"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary-hover hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
