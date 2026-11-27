import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 border border-transparent text-sm font-medium whitespace-nowrap outline-none hover:bg-muted hover:text-foreground focus-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:border-input aria-pressed:bg-primary-subtle aria-pressed:font-semibold aria-pressed:text-accent-foreground aria-pressed:hover:bg-primary-subtle-hover aria-pressed:hover:text-accent-foreground data-[state=on]:border-input data-[state=on]:bg-primary-subtle data-[state=on]:font-semibold data-[state=on]:text-accent-foreground data-[state=on]:hover:bg-primary-subtle-hover data-[state=on]:hover:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-input bg-muted text-foreground hover:bg-muted-hover hover:text-foreground",
        outline: "border border-input bg-transparent hover:bg-muted",
      },
      size: {
        default:
          "h-8 min-h-11 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 sm:min-h-8 max-sm:min-w-11",
        sm: "h-7 min-h-11 min-w-7 px-2.5 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 sm:min-h-7 max-sm:min-w-11 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-h-11 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 sm:min-h-9 max-sm:min-w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
