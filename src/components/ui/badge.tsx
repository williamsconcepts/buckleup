import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

export const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2 py-0.5 text-caption font-semibold tracking-tight",
  {
    variants: {
      variant: {
        navy: "bg-navy text-white",
        orange: "bg-brand-orange-soft text-brand-orange-accessible border border-brand-orange/30",
        blue: "bg-tint-soft text-brand-blue border border-tint-strong/60",
        neutral: "bg-tint-soft text-slate-heading border border-tint-mid",
        success: "bg-success-soft text-success-text border border-success/25",
        warning: "bg-warning-soft text-warning-text border border-warning/25",
        danger: "bg-danger-soft text-danger-text border border-danger/25",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
