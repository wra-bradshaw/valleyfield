import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center gap-1.5 overflow-hidden px-1.5 text-xs font-medium whitespace-nowrap before:size-1.5 before:shrink-0 before:bg-current before:content-[''] motion-safe:transition-colors [a]:hover:underline [a]:underline-offset-2 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary-hover text-primary-foreground",
        emphasis: "bg-primary-hover text-primary-foreground",
        neutral: "bg-transparent text-muted-foreground",
        success: "bg-success-subtle text-success-foreground",
        warning: "bg-warning-subtle text-warning-foreground",
        info: "bg-info-subtle text-info-foreground",
        destructive: "bg-destructive-subtle text-destructive",
        link: "bg-transparent text-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
