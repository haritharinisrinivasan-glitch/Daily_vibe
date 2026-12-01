import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "solid" | "bordered";
  hoverEffect?: boolean;
}

export function Card({
  className,
  variant = "glass",
  hoverEffect = false,
  children,
  ...props
}: CardProps) {
  const variantStyles = {
    glass: "glass-panel shadow-card",
    solid: "bg-white border border-cream-warm shadow-card",
    bordered: "bg-cream-ivory/50 border border-olive-sage/30 shadow-subtle",
  };

  return (
    <div
      className={cn(
        "rounded-2xl p-6 transition-all duration-200",
        variantStyles[variant],
        hoverEffect && "hover:-translate-y-0.5 hover:shadow-glass hover:border-olive-sage/50",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
