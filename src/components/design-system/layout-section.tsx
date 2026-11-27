import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Section, Subsection } from "./section";

const slides = [
  {
    src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80",
    alt: "Sunlit mountain ridge under a soft sky",
    title: "Alpine meadow",
    meta: "01 / 03",
  },
  {
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
    alt: "Sunlight filtering through a dense pine forest",
    title: "Pine ridge",
    meta: "02 / 03",
  },
  {
    src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&q=80",
    alt: "A calm river bending through green hills",
    title: "River bend",
    meta: "03 / 03",
  },
];

export function LayoutSection() {
  return (
    <Section id="layout" title="Layout & media">
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Subsection title="Aspect ratio" className="flex-col items-stretch">
          <figure className="w-full overflow-hidden border border-border-strong bg-card">
            <AspectRatio
              ratio={16 / 9}
              className="w-full overflow-hidden bg-muted"
            >
              <img
                src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80"
                alt="Pine-covered mountain valley under a misty dusk sky"
                className="h-full w-full object-cover"
              />
            </AspectRatio>
            <figcaption className="flex items-baseline justify-between gap-3 border-t border-border-strong px-3 py-2 text-sm">
              <span className="font-medium text-foreground">Alpine valley</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                16:9
              </span>
            </figcaption>
          </figure>
        </Subsection>
        <Subsection title="Carousel" className="min-w-0 flex-col items-stretch">
          <Carousel className="w-full" aria-label="Featured landscapes">
            <CarouselContent>
              {slides.map((slide) => (
                <CarouselItem key={slide.title} className="w-full">
                  <figure className="w-full overflow-hidden border border-border-strong bg-card">
                    <div className="relative aspect-video w-full overflow-hidden bg-muted">
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <figcaption className="flex items-baseline justify-between gap-3 border-t border-border-strong px-3 py-2 text-sm">
                      <span className="font-medium text-foreground">
                        {slide.title}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {slide.meta}
                      </span>
                    </figcaption>
                  </figure>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </Subsection>
      </div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Subsection title="Resizable" className="flex-col items-stretch">
          <ResizablePanelGroup
            orientation="horizontal"
            className="w-full border border-border-strong bg-card"
          >
            <ResizablePanel defaultSize={50}>
              <div className="flex h-36 items-center justify-center text-sm">
                Panel A
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={50}>
              <div className="flex h-36 items-center justify-center text-sm">
                Panel B
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </Subsection>
        <Subsection title="Scroll area" className="flex-col items-stretch">
          <ScrollArea className="h-39 w-full border border-border-strong bg-card">
            <div className="flex flex-col gap-2 p-3 text-sm">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <div key={`scroll-row-${n}`} className="flex h-7 items-center">
                  Scrollable row {n}
                </div>
              ))}
            </div>
          </ScrollArea>
        </Subsection>
      </div>
      <Subsection title="Code block" className="flex-col items-stretch">
        <CodeBlock className="w-full max-w-3xl">
          <CodeBlockHeader>
            <CodeBlockTitle>tokens.css</CodeBlockTitle>
            <CodeBlockCopyButton value="--primary: var(--color-pine-800);" />
          </CodeBlockHeader>
          <CodeBlockContent
            lineNumbers
            className="overflow-x-auto text-xs [--scroll-fade-e-size:1.75rem] sm:text-sm"
          >
            {`--background: var(--color-sage-50);\n--foreground: var(--color-pine-950);\n--primary: var(--color-pine-800);\n--accent: var(--color-pine-100);`}
          </CodeBlockContent>
        </CodeBlock>
      </Subsection>
    </Section>
  );
}
