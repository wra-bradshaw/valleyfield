import { cn } from "cn"
import { SpinnerIcon } from "@phosphor-icons/react";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <SpinnerIcon strokeWidth={2} data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 motion-safe:animate-spin motion-reduce:animate-none", className)} {...props} />
  )
}

export { Spinner }
