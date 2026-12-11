import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const alertVariants = cva("flex gap-3 rounded-md border p-4 text-small", {
  variants: {
    variant: {
      info: "border-tint-strong bg-tint-soft text-navy",
      success: "border-success/30 bg-success-soft text-success-text",
      warning: "border-warning/30 bg-warning-soft text-warning-text",
      error: "border-danger/40 bg-danger-soft text-danger-text",
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

const ALERT_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
} as const;

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  title?: string;
}

export function Alert({ className, variant = "info", title, children, ...props }: AlertProps) {
  const safeVariant = variant ?? "info";
  const Icon = ALERT_ICONS[safeVariant];
  const role = safeVariant === "error" || safeVariant === "warning" ? "alert" : "status";

  return (
    <div role={role} className={cn(alertVariants({ variant: safeVariant }), className)} {...props}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title ? <p className="font-semibold leading-snug">{title}</p> : null}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
