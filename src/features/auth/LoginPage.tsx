import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Card, Input } from "@/components/ui/primitives";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
  remember_me: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const pushToast = useToastStore((s) => s.push);
  const { setTokens, setUser, setMemberships } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      const tokenRes = await api.post("/auth/login", values);
      setTokens(tokenRes.data.access_token, tokenRes.data.refresh_token);

      const [meRes, membRes] = await Promise.all([
        api.get("/auth/me"),
        api.get("/auth/memberships"),
      ]);
      setUser(meRes.data);
      setMemberships(membRes.data);
      pushToast("Signed in to WorkPulse", "success");
      navigate("/");
    } catch (err) {
      pushToast(getApiErrorMessage(err, "Login failed"), "error");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 obsidian-radial-glow">
      <Card className="w-full max-w-md p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground primary-glow">
            WP
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Sign in to WorkPulse</h1>
            <p className="text-xs text-muted-foreground">Workforce &amp; Attendance Management</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Email</label>
            <Input type="email" placeholder="you@company.com" {...register("email")} />
            {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Password</label>
            <Input type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && (
              <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" {...register("remember_me")} className="rounded border-border" />
            Keep me signed in for 30 days
          </label>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          New organization?{" "}
          <Link to="/register" className="font-medium text-primary-hover hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
