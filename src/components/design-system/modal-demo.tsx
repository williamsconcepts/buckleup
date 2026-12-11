"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatNgnFromKobo } from "@/lib/utils/format";

export function ModalDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="outline">Preview Enrollment Modal</Button>}
      title="Confirm Level Enrollment"
      description="JavaScript — Beginner (Weeks 1–6)"
      footer={
        <>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => setOpen(false)}>
            Continue to Paystack ({formatNgnFromKobo(3500000)})
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-small text-slate-body">
        <p>
          You are enrolling in the 6-week Beginner track. Once your Paystack payment is verified, an
          instructor will be assigned to review your weekly assignments.
        </p>
        <div className="rounded-md border border-tint-mid bg-tint-soft p-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-heading">Level fee (NGN)</span>
            <span className="tabular-nums font-semibold text-navy">
              {formatNgnFromKobo(3500000)}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

