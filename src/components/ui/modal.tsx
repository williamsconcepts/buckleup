"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface ModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}
      <Dialog.Portal>
        <Dialog.Overlay className="bg-navy/60 fixed inset-0 z-50" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border border-tint-mid bg-white shadow-modal focus:outline-none",
            className
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-tint-mid px-5 py-4">
            <div className="space-y-1">
              <Dialog.Title className="text-h4 text-navy">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="text-small text-slate-muted">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close
              aria-label="Close modal"
              className="rounded-md p-1.5 text-slate-heading hover:bg-tint-soft hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="p-5">{children}</div>
          {footer ? (
            <div className="bg-tint-soft/50 flex items-center justify-end gap-2 border-t border-tint-mid px-5 py-3.5">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
