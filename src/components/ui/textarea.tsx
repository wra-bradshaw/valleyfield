import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full border border-input bg-card px-3 py-2 text-base text-foreground outline-none selection:bg-primary selection:text-primary-foreground motion-safe:transition-colors placeholder:text-subtle-foreground hover:border-input-hover focus-ring disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:pointer-fine:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
