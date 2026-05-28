import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "ink" | "accent" | "ghost";

interface CardProps extends ComponentProps<"div"> {
  children: ReactNode;
  variant?: Variant;
  interactive?: boolean;
}

const variantClasses: Record<Variant, string> = {
  default: "bg-white text-nlbb-ink border-nlbb-ink",
  ink: "bg-nlbb-ink text-nlbb-cream border-nlbb-ink",
  accent: "bg-nlbb-flame text-nlbb-cream border-nlbb-flame",
  ghost: "bg-transparent text-nlbb-ink border-nlbb-gray-200",
};

/**
 * Card com cantos vivos (radius 0), border 2px sólida e hover opcional.
 */
export function Card({
  children,
  variant = "default",
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "border-2 p-6 transition-colors duration-200 ease-out",
        variantClasses[variant],
        interactive &&
          "hover:border-nlbb-flame hover:shadow-[4px_4px_0_0_var(--color-nlbb-flame)] cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
