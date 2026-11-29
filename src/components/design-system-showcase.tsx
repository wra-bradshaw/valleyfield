import { Container } from "@/components/ui/container";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SITE } from "@/lib/site";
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
  { href: "#cards", label: "Cards" },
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
        <Container size="editorial">
          <div className="flex flex-col items-start gap-4 border-b border-border pb-6 sm:pb-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl leading-tight font-normal text-foreground sm:text-4xl">
                {SITE.name}
                <span aria-hidden="true" className="font-star not-italic">
                  {SITE.starNarrowSpace}
                  {SITE.starGlyph}
                </span>{" "}
                UI
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
                Source Serif 4, pine &amp; sage tokens, and Base UI primitives.
              </p>
            </div>

            <nav
              aria-label="Design system sections"
              className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1"
            >
              {sectionLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-primary no-underline underline-offset-4 outline-none motion-safe:transition-colors hover:text-primary-hover hover:underline hover:decoration-primary-hover focus-visible:text-primary-hover focus-visible:underline focus-ring sm:min-h-0 sm:py-1"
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
