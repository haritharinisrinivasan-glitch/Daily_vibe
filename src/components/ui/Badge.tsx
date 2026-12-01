import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "olive" | "sage" | "cream" | "amber" | "red" | "outline";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "olive",
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    olive: "bg-olive-deep text-cream-ivory",
    sage: "bg-olive-sage/20 text-olive-deep border border-olive-sage/40",
    cream: "bg-cream-warm text-content-dark border border-cream-warm",
    amber: "bg-amber-100 text-amber-900 border border-amber-200",
    red: "bg-red-100 text-red-800 border border-red-200",
    outline: "border border-content-muted/30 text-content-dark",
  };

  const sizeStyles = {
    sm: "text-[10px] px-2 py-0.5 rounded-full font-medium tracking-wide uppercase",
    md: "text-xs px-2.5 py-1 rounded-full font-medium",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center transition-colors select-none",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
