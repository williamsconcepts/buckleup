import * as React from "react";
import { clampProgress } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export interface ProgressBarProps {
  value: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showValue = true,
  className,
}: ProgressBarProps) {
  const safeValue = clampProgress(value);

  return (
    <div className={cn("space-y-1.5", className)}>
      {label || showValue ? (
        <div className="flex items-center justify-between text-caption">
          {label ? <span className="font-medium text-slate-heading">{label}</span> : <span />}
          {showValue ? (
            <span className="tabular-nums font-semibold text-navy">{safeValue}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label ?? "Course progress"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeValue}
        className="h-2 w-full overflow-hidden rounded-full bg-tint-mid"
      >
        <div
          className="h-full rounded-full bg-brand-orange transition-[width] duration-200"
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}

