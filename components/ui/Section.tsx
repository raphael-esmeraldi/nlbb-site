import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "cream" | "ink" | "alt" | "flame";
type Padding = "sm" | "md" | "lg" | "none";

interface SectionProps extends ComponentProps<"section"> {
  children: ReactNode;
  variant?: Variant;
  padding?: Padding;
}

const variantClasses: Record<Variant, string> = {
  cream: "bg-nlbb-cream text-nlbb-ink",
  ink: "bg-nlbb-ink text-nlbb-cream",
  alt: "bg-nlbb-gray-900 text-nlbb-cream",  /* alternativa escura sem Gold */
  flame: "bg-nlbb-flame text-nlbb-cream",
};

const paddingClasses: Record<Padding, string> = {
  none: "py-0",
  sm: "py-8 sm:py-12",
  md: "py-16 sm:py-24",
  lg: "py-24 sm:py-32",
};

/**
 * Section semântica com padding vertical padronizado e variantes de fundo NLBB.
 */
export function Section({
  children,
  variant = "cream",
  padding = "md",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(variantClasses[variant], paddingClasses[padding], className)}
      {...props}
    >
      {children}
    </section>
  );
}
