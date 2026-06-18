"use client";

import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading = false, disabled, children, ...props }, ref) => {
    const base = "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary: "bg-accent-600 hover:bg-accent-700 text-white focus:ring-accent-500 shadow-sm",
      secondary: "bg-cream-100 hover:bg-cream-200 text-gray-800 focus:ring-cream-400",
      ghost: "hover:bg-gray-100 text-gray-600 hover:text-gray-900 focus:ring-gray-300",
      danger: "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 shadow-sm",
      outline: "border border-gray-300 hover:border-accent-500 text-gray-700 hover:text-accent-700 bg-white focus:ring-accent-400",
    };

    const sizes = {
      sm: "text-xs px-3 py-1.5",
      md: "text-sm px-4 py-2",
      lg: "text-base px-6 py-3",
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
