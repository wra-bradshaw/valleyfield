import { CaretUpDownIcon } from "@phosphor-icons/react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Section, Subsection } from "./section";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"];

export function OverlaysSection() {
  const [hoverCardOpen, setHoverCardOpen] = useState(false);

  return (
    <Section id="overlays" title="Overlays & menus">
      <Subsection
        title="Dialog, alert dialog, sheet & drawer"
        className="w-full flex-wrap items-center gap-2.5"
      >
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Open dialog
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dialog title</DialogTitle>
              <DialogDescription>
                Dialogs focus attention on a single task.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="destructive" />}>
            Delete
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Sheet>
          <SheetTrigger render={<Button variant="outline" />}>
            Open sheet
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Sheet</SheetTitle>
              <SheetDescription>Side panel.</SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4 text-sm">
              <dl className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">Owner</dt>
                  <dd>Valleyfield</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">Updated</dt>
                  <dd>Just now</dd>
                </div>
              </dl>
            </div>
            <SheetFooter>
              <SheetClose
                render={<Button variant="outline" className="w-full" />}
              >
                Close
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>
            Open drawer
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Settings</DrawerTitle>
              <DrawerDescription>Update workspace details.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <Field>
                <FieldLabel htmlFor="drawer-name">Name</FieldLabel>
                <Input id="drawer-name" defaultValue="Valleyfield" />
              </Field>
              <Field>
                <FieldLabel htmlFor="drawer-summary">Summary</FieldLabel>
                <Textarea
                  id="drawer-summary"
                  rows={3}
                  defaultValue="New Norfolk, Tasmania."
                />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
              <DrawerClose
                render={
                  <Button
                    onClick={() =>
                      toast.add({
                        title: "Saved",
                        type: "success",
                      })
                    }
                  />
                }
              >
                Save
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </Subsection>
      <Subsection
        title="Popover, hover card, tooltip & dropdown"
        className="flex-wrap items-center gap-2.5"
      >
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>
            Popover
          </PopoverTrigger>
          <PopoverContent className="w-64 text-sm">
            Popover content with elevated surface styling.
          </PopoverContent>
        </Popover>
        <HoverCard open={hoverCardOpen} onOpenChange={setHoverCardOpen}>
          <HoverCardTrigger
            render={
              <Button
                variant="link"
                onClick={() => setHoverCardOpen((open) => !open)}
              />
            }
          >
            @shadcn
          </HoverCardTrigger>
          <HoverCardContent className="w-64 text-sm">
            Hover card with extra context.
          </HoverCardContent>
        </HoverCard>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" />}>
            Hover me
          </TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            Menu <CaretUpDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Billing</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </Subsection>
      <Subsection title="Command" className="flex-col items-stretch">
        <Command className="h-full w-full">
          <CommandInput
            aria-label="Search commands"
            placeholder="Type a command…"
          />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup heading="Suggestions">
              <CommandItem>Calendar</CommandItem>
              <CommandItem>Search emoji</CommandItem>
              <CommandItem>Calculator</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </Subsection>
      <Subsection title="Context menu" className="flex-col items-stretch">
        <ContextMenu>
          <ContextMenuTrigger
            tabIndex={0}
            role="button"
            aria-label="Right-click / long-press me — open context menu demo"
            onKeyDown={(event) => {
              const opensFromKeyboard =
                event.key === "Enter" ||
                event.key === " " ||
                event.key === "ContextMenu" ||
                (event.shiftKey && event.key === "F10");

              if (!opensFromKeyboard) {
                return;
              }

              event.preventDefault();
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.dispatchEvent(
                new MouseEvent("contextmenu", {
                  bubbles: true,
                  cancelable: true,
                  clientX: rect.left + rect.width / 2,
                  clientY: rect.top + rect.height / 2,
                }),
              );
            }}
            className="flex h-20 w-full items-center justify-center border border-dashed border-border-strong bg-card/60 text-sm text-muted-foreground outline-none focus-ring"
          >
            Right-click / long-press me
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy link</ContextMenuItem>
            <ContextMenuItem>Open in new tab</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Subsection>
      <Subsection title="Combobox & toast" className="flex-col items-stretch">
        <div className="flex flex-wrap items-center gap-3">
          <Combobox items={frameworks}>
            <ComboboxTrigger
              aria-label="Select framework"
              render={
                <Button
                  variant="outline"
                  className="w-56 justify-between font-normal"
                />
              }
            >
              <ComboboxValue placeholder="Select framework" />
            </ComboboxTrigger>
            <ComboboxContent aria-label="Frameworks">
              <ComboboxInput
                aria-label="Search frameworks"
                showTrigger={false}
                placeholder="Search…"
              />
              <ComboboxEmpty>No results.</ComboboxEmpty>
              <ComboboxList aria-label="Frameworks">
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <Button
            variant="outline"
            onClick={() =>
              toast.add({
                title: "Tokens saved",
                description: "Your design tokens were applied.",
                type: "success",
              })
            }
          >
            Show toast
          </Button>
        </div>
      </Subsection>
    </Section>
  );
}
