import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps extends ComponentProps<"div"> {
  children: ReactNode;
  width?: "narrow" | "default" | "wide" | "full";
}

const widthClasses: Record<NonNullable<ContainerProps["width"]>, string> = {
  narrow: "max-w-3xl",
  default: "max-w-7xl", // 1280px equivalente
  wide: "max-w-screen-2xl",
  full: "max-w-none",
};

/**
 * Container padronizado com max-width e gutter responsivo.
 * Mobile: 1.5rem · Desktop: 3rem.
 */
export function Container({
  children,
  width = "default",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-6 lg:px-12",
        widthClasses[width],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
