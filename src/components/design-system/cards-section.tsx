import {
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  FolderIcon,
  GearIcon,
  InfoIcon,
  PlusIcon,
  TrayIcon,
  WarningCircleIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Section, Subsection } from "./section";

const tiers = [
  {
    name: "Starter",
    price: "$0",
    cadence: "free",
    description: "Small projects.",
    features: ["3 projects", "Community support", "Basic analytics"],
    cta: "Choose Starter",
    featured: false,
  },
  {
    name: "Studio",
    price: "$29",
    cadence: "/ mo",
    description: "Active teams.",
    features: [
      "Everything in Starter",
      "Unlimited projects",
      "Token sync",
      "Priority support",
    ],
    cta: "Choose Studio",
    featured: true,
  },
  {
    name: "Scale",
    price: "Custom",
    cadence: "annual",
    description: "Custom plans.",
    features: [
      "Everything in Studio",
      "SSO / SAML",
      "Dedicated support",
      "Uptime SLA",
    ],
    cta: "Contact sales",
    featured: false,
  },
];

export function CardsSection() {
  return (
    <Section id="cards" title="Cards, alerts & lists">
      <Subsection title="Pricing tiers" className="grid w-full gap-4">
        {tiers.map((tier) => (
          <Card
            key={tier.name}
            className={
              tier.featured ? "ring-2 ring-primary ring-inset" : undefined
            }
          >
            <CardHeader>
              {tier.featured ? (
                <CardAction>
                  <Badge>Most popular</Badge>
                </CardAction>
              ) : null}
              <CardTitle>{tier.name}</CardTitle>
              <CardDescription>{tier.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="text-3xl font-semibold tracking-tight tabular-nums">
                {tier.price}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  {tier.cadence}
                </span>
              </p>
              <ul className="flex flex-col gap-2 text-sm">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <CheckIcon
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                variant={tier.featured ? "default" : "outline"}
                className="w-full"
              >
                {tier.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </Subsection>
      <Subsection title="Alerts" className="flex-col items-stretch gap-3">
        <Alert role="status">
          <InfoIcon />
          <AlertTitle>Default</AlertTitle>
          <AlertDescription>Card surface alert.</AlertDescription>
        </Alert>
        <Alert variant="success" role="status">
          <CheckCircleIcon />
          <AlertTitle>Verified</AlertTitle>
          <AlertDescription>Contrast checks passed.</AlertDescription>
        </Alert>
        <Alert variant="warning" role="status">
          <WarningIcon />
          <AlertTitle>Review pending</AlertTitle>
          <AlertDescription>2 deprecated aliases remain.</AlertDescription>
        </Alert>
        <Alert variant="info" role="status">
          <InfoIcon />
          <AlertTitle>Sync complete</AlertTitle>
          <AlertDescription>Tokens resolved from source.</AlertDescription>
        </Alert>
        <Alert variant="destructive" role="status">
          <WarningCircleIcon />
          <AlertTitle>Build failed</AlertTitle>
          <AlertDescription>Check token mapping.</AlertDescription>
        </Alert>
      </Subsection>
      <Subsection title="List" className="flex-col items-stretch">
        <ItemGroup className="gap-0 border border-border-strong bg-card">
          <Item>
            <ItemMedia variant="icon">
              <TrayIcon className="size-4" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Inbox</ItemTitle>
              <ItemDescription>12 unread messages</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="neutral">12</Badge>
            </ItemActions>
          </Item>
          <ItemSeparator className="my-0" />
          <Item>
            <ItemMedia variant="icon">
              <GearIcon className="size-4" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Settings</ItemTitle>
              <ItemDescription>Workspace preferences</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ArrowRightIcon className="size-4 text-muted-foreground" />
            </ItemActions>
          </Item>
        </ItemGroup>
      </Subsection>
      <Subsection title="Empty state" className="flex-col items-stretch">
        <Empty className="w-full border border-border-strong bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderIcon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Create your first project to get started.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm">
              <PlusIcon /> New project
            </Button>
          </EmptyContent>
        </Empty>
      </Subsection>
    </Section>
  );
}
