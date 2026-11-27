import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Section, Subsection } from "./section";

const chartData = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 68 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 54 },
  { month: "Apr", desktop: 73, mobile: 190, tablet: 39 },
  { month: "May", desktop: 209, mobile: 130, tablet: 61 },
  { month: "Jun", desktop: 214, mobile: 140, tablet: 72 },
];

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
  tablet: { label: "Tablet", color: "var(--chart-3)" },
} satisfies ChartConfig;

const accounts = [
  ["Acme Corp", "Active", "success", "$12,400"],
  ["Globex", "Pending", "warning", "$8,100"],
  ["Initech", "Archived", "neutral", "$3,900"],
] as const;

export function DataSection() {
  return (
    <Section
      id="data"
      title="Data display"
      description="Tables, status indicators, charts, and date selection."
    >
      <Subsection title="Table" className="flex-col items-stretch">
        <div className="flex w-full max-w-3xl flex-col gap-3">
          <div className="grid w-full items-stretch gap-4 md:grid-cols-3">
            <div className="w-full border border-border-strong bg-card md:col-span-2">
              <Table className="md:table-fixed">
                <caption className="sr-only">
                  Accounts with status and amount
                </caption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="md:w-1/2">Name</TableHead>
                    <TableHead className="whitespace-nowrap md:w-1/4">
                      Status
                    </TableHead>
                    <TableHead className="text-right whitespace-nowrap md:w-1/4">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map(([name, status, variant, amount]) => (
                    <TableRow key={name}>
                      <TableCell className="font-medium">{name}</TableCell>
                      <TableCell>
                        <Badge variant={variant}>{status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-col gap-3 border border-border-strong bg-card p-4">
              <p className="text-sm font-semibold">Status legend</p>
              <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2 whitespace-nowrap">
                  <Badge variant="success">Active</Badge>
                  <span>Paid and in good standing.</span>
                </li>
                <li className="flex items-center gap-2 whitespace-nowrap">
                  <Badge variant="warning">Pending</Badge>
                  <span>Awaiting confirmation.</span>
                </li>
                <li className="flex items-center gap-2 whitespace-nowrap">
                  <Badge variant="neutral">Archived</Badge>
                  <span>Read-only.</span>
                </li>
              </ul>
            </div>
          </div>
          <p className="text-xs text-subtle-foreground">
            Amounts in USD, billed monthly.
          </p>
        </div>
      </Subsection>
      <div className="grid gap-6 md:grid-cols-2">
        <Subsection title="Avatar & skeleton" className="gap-5">
          <AvatarGroup>
            <Avatar className="ring-2 ring-card">
              <AvatarImage src="https://github.com/shadcn.png" alt="shadcn" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <Avatar className="ring-2 ring-card">
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
            <Avatar className="ring-2 ring-card">
              <AvatarFallback>+9</AvatarFallback>
            </Avatar>
          </AvatarGroup>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Spinner />
        </Subsection>
        <Subsection title="Progress" className="flex-col items-stretch gap-2">
          <Progress value={42} aria-label="Storage used" />
          <p className="text-xs text-muted-foreground tabular-nums">
            42% — set via prop
          </p>
        </Subsection>
      </div>
      <div className="grid min-w-0 items-stretch gap-6 md:grid-cols-[1fr_auto]">
        <Subsection
          title="Chart"
          className="min-w-0 flex-1 flex-col items-stretch"
        >
          <div className="relative flex w-full min-w-0 flex-1 flex-col gap-3 overflow-hidden border border-border-strong bg-card p-4">
            <ChartContainer
              config={chartConfig}
              initialDimension={{ width: 220, height: 240 }}
              className="aspect-auto min-h-60 w-full min-w-0 max-w-full flex-1"
              role="img"
              aria-label="Bar chart of monthly sessions by device, January through June. Data table follows the chart."
            >
              <BarChart
                data={chartData}
                barCategoryGap="6%"
                barGap={1}
                accessibilityLayer={false}
                aria-hidden="true"
              >
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="desktop" fill="var(--color-desktop)" radius={0} />
                <Bar dataKey="mobile" fill="var(--color-mobile)" radius={0} />
                <Bar dataKey="tablet" fill="var(--color-tablet)" radius={0} />
              </BarChart>
            </ChartContainer>
            <table className="sr-only">
              <caption>Monthly sessions by device, January to June</caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Desktop</th>
                  <th scope="col">Mobile</th>
                  <th scope="col">Tablet</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((row) => (
                  <tr key={row.month}>
                    <th scope="row">{row.month}</th>
                    <td>{row.desktop}</td>
                    <td>{row.mobile}</td>
                    <td>{row.tablet}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Subsection>
        <Subsection title="Calendar" className="min-w-0 flex-col items-stretch">
          <section
            aria-label="Choose a date"
            className="flex w-full justify-center"
          >
            <Calendar
              mode="single"
              defaultMonth={new Date()}
              className="max-w-full overflow-x-auto"
            />
          </section>
        </Subsection>
      </div>
    </Section>
  );
}
