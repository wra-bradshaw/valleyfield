import { CheckIcon, PlusIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { Section, Subsection } from "./section";

export function ButtonsSection() {
  return (
    <Section
      id="buttons"
      title="Buttons & actions"
      description="Consistent heights, optical padding, local focus rings, and crisp semantic states."
    >
      <Subsection
        title="Button variants"
        className="flex-col items-stretch gap-3"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
          <a href="#tokens" className={cn(buttonVariants({ variant: "link" }))}>
            View tokens
          </a>
        </div>
      </Subsection>
      <Subsection
        title="Button sizes"
        className="w-full flex-wrap items-center gap-2.5"
      >
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="default">Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Plus">
          <PlusIcon />
        </Button>
      </Subsection>
      <Subsection title="Button group, toggle & keyboard hints">
        <ButtonGroup>
          <Button variant="outline">Left</Button>
          <Button variant="outline">Center</Button>
          <Button variant="outline">Right</Button>
        </ButtonGroup>
        <Toggle aria-label="Bold">B</Toggle>
        <ToggleGroup defaultValue={["a"]}>
          <ToggleGroupItem value="a">A</ToggleGroupItem>
          <ToggleGroupItem value="b">B</ToggleGroupItem>
          <ToggleGroupItem value="c">C</ToggleGroupItem>
        </ToggleGroup>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Subsection>
      <Subsection title="Badges & markers" className="gap-x-3 gap-y-2">
        <Badge>Emphasis</Badge>
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Marker className="w-auto max-w-full whitespace-nowrap">
          <MarkerIcon>
            <CheckIcon />
          </MarkerIcon>
          <MarkerContent>Verified</MarkerContent>
        </Marker>
      </Subsection>
    </Section>
  );
}
