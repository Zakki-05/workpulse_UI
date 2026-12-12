import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { z } from "zod";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Input } from "@/components/ui/primitives";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="liquid-orb-a absolute -top-24 left-[18%] h-80 w-80 rounded-full bg-[#703BF7]/20 blur-[120px]" />
        <div className="liquid-orb-b absolute -bottom-24 right-[15%] h-80 w-80 rounded-full bg-[#A685FA]/14 blur-[120px]" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="liquid-glass-strong liquid-shimmer relative z-10 w-full max-w-md rounded-3xl p-8"
      >
        <div className="mb-6 flex items-center gap-3">
          <WorkPulseLogo size="md" />
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Sign in to WorkPulse</h1>
            <p className="text-xs text-muted-foreground">Workforce &amp; Attendance Management</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-medium text-muted-foreground">
              Email
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              placeholder="you@company.com"
              {...register("email")}
            />
            {errors.email && (
              <p id="login-email-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-medium text-muted-foreground">
              Password
            </label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              placeholder="••••••••"
              {...register("password")}
            />
            {errors.password && (
              <p id="login-password-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.password.message}
              </p>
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
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          By signing in, you acknowledge our{" "}
          <Link to="/privacy" className="text-primary-hover hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </motion.div>
    </div>
  );
}
