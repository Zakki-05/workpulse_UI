import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { z } from "zod";
import { api, getApiErrorMessage } from "@/lib/api";
import { useToastStore } from "@/components/shared/ToastProvider";
import { Button, Input } from "@/components/ui/primitives";
import { WorkPulseLogo } from "@/components/shared/WorkPulseLogo";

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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="liquid-orb-a absolute -top-24 right-[18%] h-80 w-80 rounded-full bg-[#703BF7]/20 blur-[120px]" />
        <div className="liquid-orb-b absolute -bottom-24 left-[15%] h-80 w-80 rounded-full bg-emerald-400/12 blur-[120px]" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="liquid-glass-strong liquid-shimmer relative z-10 w-full max-w-md rounded-3xl p-8"
      >
        <div className="mb-5 flex items-center gap-3">
          <WorkPulseLogo size="md" showWordmark={false} />
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Create your WorkPulse workspace</h1>
            <p className="text-xs text-muted-foreground">
              Free &amp; open source — set up your organization account.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-full-name" className="mb-1 block text-xs font-medium text-muted-foreground">
              Full Name
            </label>
            <Input
              id="reg-full-name"
              autoComplete="name"
              aria-invalid={Boolean(errors.full_name)}
              aria-describedby={errors.full_name ? "reg-full-name-error" : undefined}
              placeholder="Jane Doe"
              {...register("full_name")}
            />
            {errors.full_name && (
              <p id="reg-full-name-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.full_name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-medium text-muted-foreground">
              Work Email
            </label>
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "reg-email-error" : undefined}
              placeholder="jane@acme.com"
              {...register("email")}
            />
            {errors.email && (
              <p id="reg-email-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1 block text-xs font-medium text-muted-foreground">
              Password
            </label>
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "reg-password-error" : undefined}
              placeholder="Min 8 chars, upper, lower, digit"
              {...register("password")}
            />
            {errors.password && (
              <p id="reg-password-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-org-name" className="mb-1 block text-xs font-medium text-muted-foreground">
              Organization Name
            </label>
            <Input
              id="reg-org-name"
              autoComplete="organization"
              aria-invalid={Boolean(errors.organization_name)}
              aria-describedby={errors.organization_name ? "reg-org-name-error" : undefined}
              placeholder="Acme Corp"
              {...register("organization_name")}
            />
            {errors.organization_name && (
              <p id="reg-org-name-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.organization_name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-org-tz" className="mb-1 block text-xs font-medium text-muted-foreground">
              Organization Timezone
            </label>
            <Input
              id="reg-org-tz"
              aria-invalid={Boolean(errors.organization_timezone)}
              {...register("organization_timezone")}
            />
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
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          See how we handle workspace data in our{" "}
          <Link to="/privacy" className="text-primary-hover hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </motion.div>
    </div>
  );
}
