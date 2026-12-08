import * as React from "react"
import { cn } from "@/lib/utils"

// shadcn/ui-style checkbox built on the native input (no radix dependency),
// with a custom check icon for smooth toggle animation.
function Checkbox({
  className,
  ...props
}: React.ComponentProps<"input"> & { checked: boolean }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <input type="checkbox" className="peer sr-only" {...props} />
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-[7px] border border-input bg-card shadow-xs transition-all",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50 peer-focus-visible:outline-none",
          "peer-checked:border-primary peer-checked:bg-primary",
          className
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "size-3.5 text-primary-foreground transition-all",
            props.checked ? "scale-100 opacity-100" : "scale-50 opacity-0"
          )}
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
    </label>
  )
}

export { Checkbox }
