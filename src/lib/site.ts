import { type HexColor, PALETTE } from "./palette.ts";

export interface NavItem {
  readonly href: string;
  readonly label: string;
}

export const SITE = {
  name: "Valleyfield",
  serviceName: "valleyfield",
  starGlyph: "✴",
  starNarrowSpace: "\u202F",
  address: "120 Hamilton Road, New Norfolk, Tasmania, Australia 7140",
  appointmentNotice: {
    lead: "Visits by",
    link: "appointment",
    tail: "only.",
  },
  defaultDescription:
    "Valleyfield is a historic privately owned property and event venue in New Norfolk, Tasmania.",
  defaultUrl: "https://valleyfieldnewnorfolk.com.au",
  locale: "en-AU",
  timeZone: "Australia/Hobart",
  navItems: [
    { href: "/", label: "Home" },
    { href: "/events", label: "Events" },
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    { href: "/gallery", label: "Gallery" },
    { href: "/contact", label: "Contact" },
  ] as readonly NavItem[],
} as const;

export const THEME_COLORS: {
  readonly background: HexColor;
  readonly heroSky: HexColor;
} = {
  background: PALETTE.sage[50],
  heroSky: PALETTE.heroSky,
};

export const HERO_SCROLL_THRESHOLD_PX = 48;

const longDateFormatter = new Intl.DateTimeFormat(SITE.locale, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: SITE.timeZone,
});

export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}

export function formatPageTitle(pageTitle?: string): string {
  return pageTitle ? `${pageTitle} — ${SITE.name}` : SITE.name;
}

export function formatAppointmentNotice(): string {
  const { lead, link, tail } = SITE.appointmentNotice;
  return `${lead} ${link} ${tail}`;
}
