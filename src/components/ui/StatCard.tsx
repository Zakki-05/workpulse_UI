import type { ReactNode } from "react";
import { Card } from "@/components/ui/primitives";
import { LivePulse } from "@/components/ui/LivePulse";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  pulse?: boolean;
  className?: string;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  pulse = false,
  className,
}: StatCardProps) {
  return (
    <Card interactive className={cn("p-5", className)}>
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs font-medium">{label}</span>
        <div className="flex items-center gap-2">
          {pulse && <LivePulse active />}
          {icon}
        </div>
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
    </Card>
  );
}
