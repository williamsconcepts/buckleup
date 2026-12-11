import * as React from "react";
import { AlertCircle, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface StateBlockProps {
  variant: "empty" | "error";
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function StateBlock({
  variant,
  title,
  description,
  action,
  className,
}: StateBlockProps) {
  const isError = variant === "error";
  const Icon = isError ? AlertCircle : FolderOpen;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex flex-col items-start gap-3 rounded-lg border p-6 sm:items-center sm:text-center",
        isError ? "border-danger/35 bg-danger-soft" : "border-tint-mid bg-tint-soft",
        className
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-md",
          isError ? "bg-white text-danger-text" : "bg-white text-navy"
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className={cn("text-h4", isError ? "text-danger-text" : "text-navy")}>{title}</h3>
        <p className="text-small text-slate-muted">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
