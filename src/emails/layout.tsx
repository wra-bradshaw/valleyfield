import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  pixelBasedPreset,
  Section,
  Tailwind,
  type TailwindConfig,
  Text,
} from "react-email";

const SITE_URL = "https://valleyfieldnewnorfolk.com.au";
const WORDMARK_IMG_URL = `${SITE_URL}/email/valleyfield-wordmark.png`;

const emailTailwindConfig: TailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        background: "#f5faf5",
        foreground: "#021c0c",
        card: "#fcfefc",
        muted: "#ebf5ec",
        "muted-foreground": "#4b5a50",
        "subtle-foreground": "#5c6c61",
        primary: "#18683c",
        "primary-hover": "#0f4828",
        "primary-foreground": "#f2fcf1",
        "primary-subtle": "#dff8df",
        border: "#c8d6c7",
        "border-strong": "#707f74",
      },
      fontFamily: {
        serif: ["Georgia", '"Times New Roman"', "Times", "serif"],
      },
    },
  },
};

export interface ValleyfieldEmailLayoutProps {
  preview: string;
  children: ReactNode;
}

export function ValleyfieldEmailLayout({
  preview,
  children,
}: ValleyfieldEmailLayoutProps) {
  const year = new Date().getFullYear();

  return (
    <Html lang="en">
      <Tailwind config={emailTailwindConfig}>
        <Head>
          <meta name="color-scheme" content="light" />
          <meta name="supported-color-schemes" content="light" />
        </Head>
        <Preview>{preview}</Preview>
        <Body className="m-0 bg-background px-4 py-10 font-serif text-foreground">
          <Container className="mx-auto max-w-[560px] border border-solid border-border-strong bg-card">
            <Section className="h-[3px] bg-primary" />

            <Section className="border-0 border-b border-solid border-border px-8 py-6 text-center">
              <Link
                href={SITE_URL}
                className="inline-block text-[22px] font-semibold text-foreground no-underline"
              >
                <Img
                  src={WORDMARK_IMG_URL}
                  width={163}
                  height={30}
                  alt="Valleyfield"
                  className="mx-auto block"
                />
              </Link>
            </Section>

            <Section className="px-8 py-7">{children}</Section>

            <Section className="border-0 border-t border-solid border-border bg-muted px-8 py-6 text-center">
              <Link
                href={SITE_URL}
                className="mb-2 inline-block text-[14px] font-semibold text-foreground no-underline"
              >
                <Img
                  src={WORDMARK_IMG_URL}
                  width={103}
                  height={19}
                  alt="Valleyfield"
                  className="mx-auto block"
                />
              </Link>
              <Text className="m-0 text-[13px] leading-[20px] text-muted-foreground">
                120 Hamilton Road, New Norfolk, Tasmania, Australia 7140
              </Text>
              <Text className="mx-0 mt-2 mb-0 text-[13px] leading-[20px] text-muted-foreground">
                Visits by{" "}
                <Link
                  href={`${SITE_URL}/contact`}
                  className="text-primary underline"
                >
                  appointment
                </Link>{" "}
                only.
              </Text>
              <Text className="mx-0 mt-3 mb-0 text-[12px] leading-[18px] text-subtle-foreground">
                &copy; {year} Valleyfield &middot;{" "}
                <Link
                  href={SITE_URL}
                  className="text-subtle-foreground underline"
                >
                  valleyfieldnewnorfolk.com.au
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
