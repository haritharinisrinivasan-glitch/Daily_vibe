"use client";

import React, { useState } from "react";
import { Lock, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
  helperText?: string;
}

/**
 * Password field with a show/hide toggle and a Caps Lock warning.
 * Matches the styling of the shared <Input /> so forms stay visually consistent.
 */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, error, helperText, id, onKeyUp, onKeyDown, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const [capsOn, setCapsOn] = useState(false);

    const inputId =
      id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-") : undefined);

    const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (typeof e.getModifierState === "function") {
        setCapsOn(e.getModifierState("CapsLock"));
      }
    };

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-content-dark tracking-wide"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          <div className="absolute left-3.5 text-content-muted pointer-events-none flex items-center">
            <Lock className="w-4 h-4" />
          </div>

          <input
            id={inputId}
            ref={ref}
            type={visible ? "text" : "password"}
            className={cn(
              "w-full rounded-xl bg-white/70 border border-cream-warm pl-10 pr-11 py-2.5 text-sm text-content-dark placeholder:text-content-muted/60 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-olive-sage/60 focus:border-olive focus:bg-white shadow-subtle",
              error && "border-red-400 focus:border-red-500 focus:ring-red-200 bg-red-50/20",
              className
            )}
            onKeyUp={(e) => {
              handleKey(e);
              onKeyUp?.(e);
            }}
            onKeyDown={(e) => {
              handleKey(e);
              onKeyDown?.(e);
            }}
            {...props}
          />

          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute right-2.5 rounded-lg p-1.5 text-content-muted hover:text-olive-deep hover:bg-olive-sage/15 transition-colors"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            tabIndex={-1}
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {error ? (
          <p className="text-xs text-red-600 font-medium">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-content-muted">{helperText}</p>
        ) : null}

        {capsOn && !error && (
          <p className="flex items-center gap-1.5 text-xs text-amber-700 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            Caps Lock is on
          </p>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";
