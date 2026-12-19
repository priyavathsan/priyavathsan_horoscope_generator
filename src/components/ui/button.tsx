import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-maroon-700 text-ivory-50 shadow-sm hover:bg-maroon-800 border border-gold-500/30",
        gold:
          "bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 text-ivory-50 shadow-sm hover:from-gold-700 hover:to-gold-700 border border-gold-300/40",
        outline:
          "border border-temple-border bg-ivory-50 text-maroon-800 hover:bg-ivory-200/80 hover:border-gold-500/60",
        secondary:
          "bg-ivory-200 text-temple-ink hover:bg-ivory-300/80 border border-temple-border/70",
        ghost: "text-maroon-800 hover:bg-ivory-200/70",
        destructive: "bg-red-700 text-white hover:bg-red-800",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  ),
);
Button.displayName = "Button";
