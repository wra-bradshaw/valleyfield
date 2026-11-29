import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "react-email";
import { EMAIL_PLACEHOLDERS } from "../lib/email-template";
import { SITE } from "../lib/site";
import { EMAIL_WORDMARK, emailTailwindConfig } from "./theme";

export interface ValleyfieldEmailLayoutProps {
  preview: string;
  siteUrl?: string;
  year?: number | string;
  children: ReactNode;
}

export function ValleyfieldEmailLayout({
  preview,
  siteUrl = EMAIL_PLACEHOLDERS.siteUrl,
  year = EMAIL_PLACEHOLDERS.year,
  children,
}: ValleyfieldEmailLayoutProps) {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, "");
  const wordmarkImgUrl = `${normalizedSiteUrl}${EMAIL_WORDMARK.path}`;
  const displayHost = new URL(normalizedSiteUrl).host;

  return (
    <Html lang={SITE.locale}>
      <Tailwind config={emailTailwindConfig}>
        <Head>
          <meta name="color-scheme" content="light" />
          <meta name="supported-color-schemes" content="light" />
        </Head>
        <Preview>{preview}</Preview>
        <Body className="m-0 bg-background p-4 font-serif text-foreground">
          <Container>
            <Section>{children}</Section>

            <Section className="px-8 py-6 text-center">
              <Link
                href={normalizedSiteUrl}
                className="mb-2 inline-block text-[14px] font-semibold text-foreground no-underline"
              >
                <Img
                  src={wordmarkImgUrl}
                  width={EMAIL_WORDMARK.width}
                  height={EMAIL_WORDMARK.height}
                  alt={SITE.name}
                  className="mx-auto block"
                />
              </Link>
              <Text className="m-0 text-[13px] leading-[20px] text-muted-foreground">
                {SITE.address}
              </Text>
              <Text className="mx-0 mt-2 mb-0 text-[13px] leading-[20px] text-muted-foreground">
                {SITE.appointmentNotice.lead}{" "}
                <Link
                  href={`${normalizedSiteUrl}/contact`}
                  className="text-primary underline"
                >
                  {SITE.appointmentNotice.link}
                </Link>{" "}
                {SITE.appointmentNotice.tail}
              </Text>
              <Text className="mx-0 mt-3 mb-0 text-[12px] leading-[18px] text-subtle-foreground">
                &copy; {year} {SITE.name} &middot;{" "}
                <Link
                  href={normalizedSiteUrl}
                  className="text-subtle-foreground underline"
                >
                  {displayHost}
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
