import { Heading, Hr, Link, Section, Text } from "react-email";
import {
  CONFIRMATION_COPY,
  EMAIL_PLACEHOLDERS,
  OWNER_NOTIFICATION_COPY,
} from "../lib/email-template";
import { SITE } from "../lib/site";
import { ValleyfieldEmailLayout } from "./layout";
import { EMAIL_COLORS } from "./theme";

export interface ContactOwnerEmailProps {
  name?: string;
  email?: string;
  guestsLine?: string;
  details?: string;
  siteUrl?: string;
  year?: number | string;
}

export function ContactOwnerEmail({
  name = EMAIL_PLACEHOLDERS.name,
  email = EMAIL_PLACEHOLDERS.email,
  guestsLine = EMAIL_PLACEHOLDERS.guestsLine,
  details = EMAIL_PLACEHOLDERS.details,
  siteUrl = EMAIL_PLACEHOLDERS.siteUrl,
  year = EMAIL_PLACEHOLDERS.year,
}: ContactOwnerEmailProps) {
  return (
    <ValleyfieldEmailLayout
      preview={`New event enquiry from ${name}`}
      siteUrl={siteUrl}
      year={year}
    >
      <Heading
        as="h1"
        className="mx-0 mt-0 mb-5 text-[24px] font-normal leading-[32px] text-foreground"
      >
        New event enquiry
      </Heading>

      <Text className="mx-0 mt-0 mb-6 text-[16px] leading-[26px] text-foreground">
        {OWNER_NOTIFICATION_COPY.lead} {OWNER_NOTIFICATION_COPY.replyHint}
      </Text>

      <Section className="mb-6 border border-solid border-border bg-background p-4">
        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          From
        </Text>
        <Text className="m-0 text-[15px] leading-[24px] text-foreground">
          {name} (
          <Link href={`mailto:${email}`} className="text-primary underline">
            {email}
          </Link>
          )
        </Text>

        <Hr
          className="my-4 border-border"
          style={{ borderTopColor: EMAIL_COLORS.border }}
        />

        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          {CONFIRMATION_COPY.guestEstimateLabel}
        </Text>
        <Text className="m-0 text-[15px] leading-[24px] text-foreground">
          {guestsLine}
        </Text>

        <Hr
          className="my-4 border-border"
          style={{ borderTopColor: EMAIL_COLORS.border }}
        />

        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          Message
        </Text>
        <Text className="m-0 whitespace-pre-line text-[15px] leading-[24px] text-foreground">
          {details}
        </Text>
      </Section>
    </ValleyfieldEmailLayout>
  );
}

ContactOwnerEmail.PreviewProps = {
  name: "Clara Vance",
  email: "clara@example.com",
  guestsLine: "Around 90 guests",
  details:
    "We are hoping to host a late autumn garden wedding in May next year, with ceremony on the lawn and dinner in the Coach House.\n\nWe would love to arrange a visit to see the grounds.",
  siteUrl: SITE.defaultUrl,
  year: new Date().getFullYear(),
} satisfies ContactOwnerEmailProps;

export default ContactOwnerEmail;
