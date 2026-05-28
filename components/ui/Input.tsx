import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  label?: string;
  hint?: string;
  error?: string;
}

const baseFieldClasses = cn(
  "w-full bg-white text-nlbb-ink",
  "border-2 border-nlbb-ink",
  "px-4 py-3 text-base font-sans",
  "placeholder:text-nlbb-gray-400",
  "focus:outline-none focus:border-nlbb-flame focus:ring-0",
  "transition-colors duration-150",
  "disabled:opacity-50 disabled:cursor-not-allowed",
  "rounded-none"
);

export function Input({ label, hint, error, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="font-sans text-sm font-semibold uppercase tracking-wider text-nlbb-ink"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(baseFieldClasses, error && "border-nlbb-danger", className)}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${inputId}-hint` : undefined}
        {...props}
      />
      {(hint || error) && (
        <p
          id={`${inputId}-hint`}
          className={cn(
            "text-xs",
            error ? "text-nlbb-danger font-semibold" : "text-nlbb-gray-500"
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

interface TextareaProps extends ComponentProps<"textarea"> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, className, id, ...props }: TextareaProps) {
  const textareaId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="font-sans text-sm font-semibold uppercase tracking-wider text-nlbb-ink"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          baseFieldClasses,
          "min-h-32 resize-y",
          error && "border-nlbb-danger",
          className
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${textareaId}-hint` : undefined}
        {...props}
      />
      {(hint || error) && (
        <p
          id={`${textareaId}-hint`}
          className={cn(
            "text-xs",
            error ? "text-nlbb-danger font-semibold" : "text-nlbb-gray-500"
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

interface SelectProps extends ComponentProps<"select"> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Select({ label, hint, error, className, id, children, ...props }: SelectProps) {
  const selectId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="font-sans text-sm font-semibold uppercase tracking-wider text-nlbb-ink"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(baseFieldClasses, "cursor-pointer", error && "border-nlbb-danger", className)}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${selectId}-hint` : undefined}
        {...props}
      >
        {children}
      </select>
      {(hint || error) && (
        <p
          id={`${selectId}-hint`}
          className={cn(
            "text-xs",
            error ? "text-nlbb-danger font-semibold" : "text-nlbb-gray-500"
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
