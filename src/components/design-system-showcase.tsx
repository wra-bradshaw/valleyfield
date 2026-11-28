import { ArrowRightIcon, BellIcon } from "@phosphor-icons/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Toaster, toast } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ButtonsSection } from "./design-system/buttons-section";
import { CardsSection } from "./design-system/cards-section";
import { DataSection } from "./design-system/data-section";
import { FormsSection } from "./design-system/forms-section";
import { LayoutSection } from "./design-system/layout-section";
import { MessagingSection } from "./design-system/messaging-section";
import { NavigationSection } from "./design-system/navigation-section";
import { OverlaysSection } from "./design-system/overlays-section";
import { TokensSection } from "./design-system/tokens-section";

const sectionLinks = [
  { href: "#tokens", label: "Tokens" },
  { href: "#buttons", label: "Buttons" },
  { href: "#cards", label: "Cards & Alerts" },
  { href: "#navigation", label: "Navigation" },
  { href: "#forms", label: "Forms" },
  { href: "#data", label: "Data" },
  { href: "#overlays", label: "Overlays" },
  { href: "#layout", label: "Layout" },
  { href: "#ai", label: "Messaging" },
];

export default function DesignSystemShowcase() {
  return (
    <Toaster>
      <TooltipProvider>
        <Container>
          <div className="flex flex-col items-start gap-5 border-b border-border pb-6 sm:pb-8">
            <div className="flex flex-col gap-3">
              <h1 className="text-2xl leading-tight font-normal tracking-tight text-foreground sm:text-3xl">
                Valleyfield
                <span aria-hidden="true" className="font-star not-italic">
                  {"\u202F\u2734"}
                </span>{" "}
                UI
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Unified tokens, surface hierarchy, parent-owned spacing, and
                accessible components set in Source Serif 4 with Phosphor icons.
              </p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-subtle-foreground">
                <span>Design System v2</span>
                <span aria-hidden="true">·</span>
                <span>Tailwind v4</span>
                <span aria-hidden="true">·</span>
                <span>Base UI</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a href="#buttons" className={cn(buttonVariants())}>
                Get Started <ArrowRightIcon data-icon="inline-end" />
              </a>
              <a
                href="#tokens"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                <span className="sm:hidden">Docs</span>
                <span className="hidden sm:inline">Documentation</span>
              </a>
              <Button
                variant="ghost"
                aria-label="Enable notifications"
                className="max-sm:size-11 max-sm:px-0"
                onClick={() =>
                  toast.add({
                    title: "Notifications enabled",
                    description: "Token updates will appear here.",
                    type: "info",
                  })
                }
              >
                <BellIcon data-icon="inline-start" />
                <span className="hidden sm:inline">Notifications</span>
              </Button>
            </div>

            <nav
              aria-label="Design system sections"
              className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2"
            >
              {sectionLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 shrink-0 snap-start items-center text-sm font-medium text-muted-foreground underline-offset-4 outline-none motion-safe:transition-colors hover:text-foreground hover:underline focus-visible:text-foreground focus-visible:underline focus-ring"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <TokensSection />
          <ButtonsSection />
          <CardsSection />
          <NavigationSection />
          <FormsSection />
          <DataSection />
          <OverlaysSection />
          <LayoutSection />
          <MessagingSection />
        </Container>
      </TooltipProvider>
    </Toaster>
  );
}
