import { CaretUpDownIcon, CheckIcon } from "@phosphor-icons/react";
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
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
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
import { Switch } from "@/components/ui/switch";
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
    <Section
      id="overlays"
      title="Overlays & menus"
      description="Dialogs, sheets, drawers, popovers, menus, and command palette."
    >
      <div className="grid w-full gap-6 md:grid-cols-2">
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
                <SheetDescription>Appears from the side.</SheetDescription>
              </SheetHeader>
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 text-sm">
                <p className="text-muted-foreground">
                  Sheets keep a secondary task beside the page you were reading,
                  so you can review details without losing context.
                </p>
                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <p className="font-medium text-foreground">In this panel</p>
                  <ul className="flex flex-col gap-2">
                    <li className="flex items-center gap-2">
                      <CheckIcon
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      Persists alongside the current page
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      Traps focus until dismissed
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      Returns focus to its trigger
                    </li>
                  </ul>
                </div>
                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <p className="font-medium text-foreground">Shortcut</p>
                  <p className="text-muted-foreground">
                    Press <Kbd>Esc</Kbd> or use the footer button to close.
                  </p>
                </div>
                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <p className="font-medium text-foreground">Details</p>
                  <dl className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Owner</dt>
                      <dd>Valleyfield team</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Updated</dt>
                      <dd>Just now</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Visibility</dt>
                      <dd>Workspace</dd>
                    </div>
                  </dl>
                </div>
              </div>
              <SheetFooter>
                <SheetClose
                  render={<Button variant="outline" className="w-full" />}
                >
                  Close panel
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
                <DrawerTitle>Workspace settings</DrawerTitle>
                <DrawerDescription>
                  Update how this workspace appears to your team.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <Field>
                  <FieldLabel htmlFor="drawer-name">Workspace name</FieldLabel>
                  <Input id="drawer-name" defaultValue="Valleyfield" />
                  <FieldDescription>
                    Shown in the sidebar and shared links.
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="drawer-summary">Summary</FieldLabel>
                  <Textarea
                    id="drawer-summary"
                    rows={3}
                    defaultValue="Editorial botanical design system built with Astro, Tailwind v4, and Base UI."
                  />
                </Field>
                <div className="flex flex-col gap-2 border-t border-border pt-4">
                  <p className="text-sm font-medium">Team access</p>
                  <ul className="flex flex-col gap-2 text-sm">
                    <li className="flex items-center justify-between gap-4">
                      <span>Ada Lovelace</span>
                      <span className="text-xs text-muted-foreground">
                        Owner
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-4">
                      <span>Grace Hopper</span>
                      <span className="text-xs text-muted-foreground">
                        Editor
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-4">
                      <span>Alan Turing</span>
                      <span className="text-xs text-muted-foreground">
                        Viewer
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-col gap-3 border-t border-border pt-4">
                  <p className="text-sm font-medium">Notifications</p>
                  <Field orientation="horizontal" className="items-start">
                    <Switch id="drawer-digest" defaultChecked />
                    <div className="flex flex-col gap-0.5">
                      <FieldLabel htmlFor="drawer-digest">
                        Weekly digest
                      </FieldLabel>
                      <FieldDescription>
                        Token changes and review requests, every Monday.
                      </FieldDescription>
                    </div>
                  </Field>
                  <Field orientation="horizontal" className="items-start">
                    <Switch id="drawer-mentions" />
                    <div className="flex flex-col gap-0.5">
                      <FieldLabel htmlFor="drawer-mentions">
                        Mention alerts
                      </FieldLabel>
                      <FieldDescription>
                        Email me when a teammate mentions this workspace.
                      </FieldDescription>
                    </div>
                  </Field>
                </div>
                <div className="flex flex-col gap-3 border-t border-border pt-4">
                  <p className="text-sm font-medium">Danger zone</p>
                  <p className="text-sm text-muted-foreground">
                    Deleting this workspace removes its tokens, members, and
                    shared links. This cannot be undone.
                  </p>
                  <Button
                    variant="destructive-subtle"
                    size="sm"
                    className="self-start"
                  >
                    Delete workspace
                  </Button>
                </div>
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
                          title: "Workspace saved",
                          description: "Your changes are live.",
                          type: "success",
                        })
                      }
                    />
                  }
                >
                  Save changes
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
      </div>
      <div className="grid items-stretch gap-6 md:grid-cols-2">
        <Subsection title="Command" className="flex-col items-stretch">
          <Command className="h-full w-full max-w-md">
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
        <div className="flex min-w-0 flex-col gap-6">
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
          <Subsection
            title="Combobox & toast"
            className="flex-col items-stretch"
          >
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
        </div>
      </div>
    </Section>
  );
}
