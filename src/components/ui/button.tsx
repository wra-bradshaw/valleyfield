import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap outline-none select-none motion-safe:transition-colors focus-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline:
          "border-input bg-card text-foreground hover:border-input-hover hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover aria-expanded:text-secondary-foreground",
        ghost:
          "text-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:border-destructive-hover hover:bg-destructive-hover",
        "destructive-subtle":
          "border-destructive-border bg-destructive-subtle text-destructive hover:bg-destructive-subtle-hover focus-visible:border-destructive",
        link: "text-primary underline underline-offset-4 hover:text-primary-hover",
      },
      size: {
        default:
          "h-9 max-sm:min-h-11 gap-1.5 px-3.5 max-sm:px-4 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 min-h-11 gap-1 px-2 max-sm:px-2.5 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 sm:min-h-6 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 max-sm:min-h-11 gap-1.5 px-3 max-sm:px-3.5 text-sm has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 max-sm:min-h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-9 min-h-11 min-w-11 sm:min-h-9 sm:min-w-9",
        "icon-xs":
          "size-6 max-sm:min-h-11 max-sm:min-w-11 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 min-h-11 min-w-11 sm:min-h-8 sm:min-w-8",
        "icon-lg": "size-10 min-h-11 min-w-11 sm:min-h-10 sm:min-w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
