import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        /* Brand orange with Deep Navy text = 7.3:1 contrast (WCAG AAA) */
        primary:
          "bg-brand-orange text-navy hover:bg-brand-orange-hover active:bg-brand-orange-hover",
        /* Deep navy structural secondary button */
        secondary: "bg-navy text-white hover:bg-navy-light active:bg-navy-muted",
        /* Accessible dark blue action */
        blue: "bg-brand-blue text-white hover:bg-navy-light",
        /* Outlined button */
        outline:
          "border border-tint-strong bg-white text-navy hover:bg-tint-soft hover:border-brand-blue",
        /* Subtle ghost button */
        ghost: "text-slate-heading hover:bg-tint-soft hover:text-navy",
        /* Destructive action (WCAG AA compliant #B81D2B with white text) */
        destructive: "bg-danger-text text-white hover:bg-danger",
        /* Text link styled button */
        link: "text-brand-blue underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "h-8 px-3 text-small",
        md: "h-10 px-4 text-small",
        lg: "h-12 px-6 text-body",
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
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    if (asChild) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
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
