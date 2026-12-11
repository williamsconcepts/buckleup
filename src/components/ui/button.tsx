import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 touch-manipulation",
  {
    variants: {
      variant: {
        /* Brand orange with Deep Navy text = 7.3:1 contrast (WCAG AAA) */
        primary:
          "bg-brand-orange text-navy hover:bg-brand-orange-hover active:bg-brand-orange-hover shadow-subtle",
        /* Deep navy structural secondary button with crisp white text (15.8:1 AAA) */
        secondary: "bg-navy text-white hover:bg-navy-light active:bg-navy-muted shadow-subtle",
        /* Accessible dark blue action with crisp white text (9.1:1 AAA) */
        blue: "bg-brand-blue text-white hover:bg-navy-light shadow-subtle",
        /* Outlined button with clear border & navy text */
        outline:
          "border border-tint-strong bg-white text-navy hover:bg-tint-soft hover:border-brand-blue",
        /* Subtle ghost button */
        ghost: "text-navy hover:bg-tint-soft hover:text-navy",
        /* Destructive action (WCAG AA compliant #B81D2B with white text) */
        destructive: "bg-danger-text text-white hover:bg-danger shadow-subtle",
        /* Text link styled button */
        link: "text-brand-blue underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "min-h-[36px] px-3.5 py-1.5 text-small",
        md: "min-h-[42px] px-4 py-2 text-small",
        lg: "min-h-[48px] px-6 py-2.5 text-body",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, isLoading = false, disabled, children, ...props },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    if (asChild) {
      return (
        <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props}>
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        {...props}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </Comp>
    );
  }
);
Button.displayName = "Button";
