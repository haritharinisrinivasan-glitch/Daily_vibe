import React from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  badge?: string;
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  badge,
  className,
}: MetricCardProps) {
  return (
    <Card
      variant="glass"
      hoverEffect
      className={cn("flex flex-col justify-between p-5", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-content-muted uppercase tracking-wider">
          {title}
        </span>
        <div className="p-2.5 rounded-xl bg-olive-sage/20 text-olive-deep">
          {icon}
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-content-dark tracking-tight">
            {value}
          </h3>
          {trend && (
            <span className="text-xs font-semibold text-olive">{trend}</span>
          )}
        </div>
        {(subtitle || badge) && (
          <div className="flex items-center gap-2 mt-1.5">
            {badge && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cream-warm text-olive-deep">
                {badge}
              </span>
            )}
            {subtitle && (
              <p className="text-xs text-content-muted font-medium">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
