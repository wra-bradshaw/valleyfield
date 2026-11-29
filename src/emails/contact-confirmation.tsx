import { Heading, Hr, Section, Text } from "react-email";
import { formatAppointmentNotice, SITE } from "../lib/site";
import { ValleyfieldEmailLayout } from "./layout";
import { EMAIL_COLORS } from "./theme";

export interface ContactConfirmationEmailProps {
  name: string;
  guestsLine: string;
  details: string;
  siteUrl?: string;
}

const CONFIRMATION_LEAD = `This email is to confirm your enquiry about hosting an event at ${SITE.name}.`;
const CONFIRMATION_FOLLOWUP =
  "Thank you for getting in touch. You can expect a response in the coming weeks.";
const GUEST_ESTIMATE_LABEL = "Rough guest estimate";

export function formatContactConfirmationText({
  name,
  guestsLine,
  details,
}: Pick<
  ContactConfirmationEmailProps,
  "name" | "guestsLine" | "details"
>): string {
  return [
    `Hi ${name},`,
    "",
    CONFIRMATION_LEAD,
    CONFIRMATION_FOLLOWUP,
    "",
    "Summary of your enquiry:",
    `${GUEST_ESTIMATE_LABEL}: ${guestsLine}`,
    "",
    details,
    "",
    SITE.name,
    SITE.address,
    formatAppointmentNotice(),
  ].join("\n");
}

export function ContactConfirmationEmail({
  name,
  guestsLine,
  details,
  siteUrl,
}: ContactConfirmationEmailProps) {
  return (
    <ValleyfieldEmailLayout preview={CONFIRMATION_LEAD} siteUrl={siteUrl}>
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
        {CONFIRMATION_LEAD} {CONFIRMATION_FOLLOWUP}
      </Text>

      <Section className="mb-6 border border-solid border-border bg-background p-4">
        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          {GUEST_ESTIMATE_LABEL}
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
} satisfies ContactConfirmationEmailProps;

export default ContactConfirmationEmail;
