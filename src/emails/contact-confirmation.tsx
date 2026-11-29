import { Heading, Hr, Section, Text } from "react-email";
import { CONFIRMATION_COPY, EMAIL_PLACEHOLDERS } from "../lib/email-template";
import { SITE } from "../lib/site";
import { ValleyfieldEmailLayout } from "./layout";
import { EMAIL_COLORS } from "./theme";

export interface ContactConfirmationEmailProps {
  name?: string;
  guestsLine?: string;
  details?: string;
  siteUrl?: string;
  year?: number | string;
}

export function ContactConfirmationEmail({
  name = EMAIL_PLACEHOLDERS.name,
  guestsLine = EMAIL_PLACEHOLDERS.guestsLine,
  details = EMAIL_PLACEHOLDERS.details,
  siteUrl = EMAIL_PLACEHOLDERS.siteUrl,
  year = EMAIL_PLACEHOLDERS.year,
}: ContactConfirmationEmailProps) {
  return (
    <ValleyfieldEmailLayout
      preview={CONFIRMATION_COPY.lead}
      siteUrl={siteUrl}
      year={year}
    >
      <Heading
        as="h1"
        className="mx-0 mt-0 mb-5 text-[24px] font-normal leading-[32px] text-foreground"
      >
        Enquiry confirmation
      </Heading>

      <Text className="mx-0 mt-0 mb-4 text-[16px] leading-[26px] text-foreground">
        Hi {name},
      </Text>

      <Text className="mx-0 mt-0 mb-6 text-[16px] leading-[26px] text-foreground">
        {CONFIRMATION_COPY.lead} {CONFIRMATION_COPY.followup}
      </Text>

      <Section className="mb-6 border border-solid border-border bg-background p-4">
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
          Your message
        </Text>
        <Text className="m-0 whitespace-pre-line text-[15px] leading-[24px] text-foreground">
          {details}
        </Text>
      </Section>
    </ValleyfieldEmailLayout>
  );
}

ContactConfirmationEmail.PreviewProps = {
  name: "Clara Vance",
  guestsLine: "Around 90 guests",
  details:
    "We are hoping to host a late autumn garden wedding in May next year, with ceremony on the lawn and dinner in the Coach House.\n\nWe would love to arrange a visit to see the grounds.",
  siteUrl: SITE.defaultUrl,
  year: new Date().getFullYear(),
} satisfies ContactConfirmationEmailProps;

export default ContactConfirmationEmail;
