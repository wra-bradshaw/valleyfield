import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("motion-safe:animate-pulse motion-reduce:animate-none bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
