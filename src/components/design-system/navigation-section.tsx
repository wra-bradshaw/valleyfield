import { CaretDownIcon } from "@phosphor-icons/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Section, Subsection } from "./section";

export function NavigationSection() {
  return (
    <Section id="navigation" title="Navigation">
      <Subsection title="Breadcrumb (nested pages)">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/blog">Blog</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Hop picking</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Subsection>
      <Subsection title="Tabs (default)" className="flex-col items-stretch">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
          </TabsList>
          <TabsContent
            value="overview"
            className="pt-2 text-sm text-muted-foreground"
          >
            Overview panel.
          </TabsContent>
          <TabsContent
            value="tokens"
            className="pt-2 text-sm text-muted-foreground"
          >
            Token values.
          </TabsContent>
          <TabsContent
            value="components"
            className="pt-2 text-sm text-muted-foreground"
          >
            Component list.
          </TabsContent>
        </Tabs>
      </Subsection>
      <Subsection title="Tabs (line)" className="flex-col items-stretch">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList variant="line">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
          </TabsList>
          <TabsContent
            value="overview"
            className="pt-2 text-sm text-muted-foreground"
          >
            Underline tab bar.
          </TabsContent>
          <TabsContent
            value="tokens"
            className="pt-2 text-sm text-muted-foreground"
          >
            Token values.
          </TabsContent>
          <TabsContent
            value="components"
            className="pt-2 text-sm text-muted-foreground"
          >
            Component list.
          </TabsContent>
        </Tabs>
      </Subsection>
      <Subsection title="Pagination">
        <Pagination className="mx-0 w-auto justify-start">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#navigation" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#navigation" isActive aria-label="Page 1">
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#navigation" aria-label="Page 2">
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#navigation" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Subsection>
      <Subsection
        title="Nav menu & menubar"
        className="gap-x-6 gap-y-2 max-sm:flex-col max-sm:items-start"
      >
        <NavigationMenu aria-label="Component navigation">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink href="#tokens">Overview</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#cards">Components</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#layout">Patterns</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New file</MenubarItem>
              <MenubarItem>Open</MenubarItem>
              <MenubarSeparator />
              <MenubarItem>Export</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Undo</MenubarItem>
              <MenubarItem>Redo</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </Subsection>
      <Subsection title="Accordion" className="flex-col items-stretch">
        <Accordion
          defaultValue={["a"]}
          className="w-full border border-border-strong bg-card px-4"
        >
          <AccordionItem value="a">
            <AccordionTrigger>Stack</AccordionTrigger>
            <AccordionContent>shadcn, Base UI, Tailwind v4.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Tokens</AccordionTrigger>
            <AccordionContent>
              CSS variables in{" "}
              <code className="bg-muted px-1 py-0.5 font-mono text-xs">
                src/styles/tokens.css
              </code>
              .
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Subsection>
      <Subsection title="Collapsible" className="flex-col items-stretch">
        <Collapsible className="w-full border border-border-strong bg-card p-3">
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
            Details <CaretDownIcon />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2 text-sm text-muted-foreground">
            Hidden details.
          </CollapsibleContent>
        </Collapsible>
      </Subsection>
    </Section>
  );
}
