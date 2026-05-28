import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "track-a" | "track-b" | "ghost" | "outline" | "inverse";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  "track-a":
    "bg-nlbb-flame text-nlbb-cream hover:bg-nlbb-ink hover:text-nlbb-flame border-2 border-nlbb-flame",
  "track-b":
    "bg-nlbb-ink text-nlbb-cream hover:bg-nlbb-gray-800 border-2 border-nlbb-gray-600 hover:border-nlbb-cream",
  ghost:
    "bg-transparent text-nlbb-cream hover:bg-nlbb-gray-800 border-2 border-transparent",
  outline:
    "bg-transparent text-nlbb-cream hover:bg-nlbb-gray-800 border-2 border-nlbb-gray-600 hover:border-nlbb-cream",
  inverse:
    "bg-nlbb-cream text-nlbb-ink hover:bg-nlbb-flame hover:text-nlbb-cream border-2 border-nlbb-cream",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
};

const baseClasses = cn(
  "inline-flex items-center justify-center gap-2",
  "font-sans font-semibold uppercase tracking-wider",
  "transition-colors duration-200 ease-out",
  "focus-visible:outline-2 focus-visible:outline-nlbb-flame focus-visible:outline-offset-2",
  "disabled:opacity-50 disabled:cursor-not-allowed",
  "select-none"
);

interface SharedProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
}

type ButtonProps = SharedProps & Omit<ComponentProps<"button">, "className" | "children">;
type LinkButtonProps = SharedProps & {
  href: string;
  external?: boolean;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">;

export function Button({
  variant = "track-a",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  variant = "track-a",
  size = "md",
  className,
  href,
  external,
  children,
  ...props
}: LinkButtonProps) {
  const styles = cn(baseClasses, variantClasses[variant], sizeClasses[size], className);

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={styles} {...props}>
      {children}
    </Link>
  );
}
