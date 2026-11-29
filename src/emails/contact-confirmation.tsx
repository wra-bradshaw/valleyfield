import { Heading, Hr, Section, Text } from "react-email";
import { ValleyfieldEmailLayout } from "./layout";

export interface ContactConfirmationEmailProps {
  name: string;
  guestsLine: string;
  details: string;
  siteUrl?: string;
}

export function ContactConfirmationEmail({
  name,
  guestsLine,
  details,
  siteUrl,
}: ContactConfirmationEmailProps) {
  return (
    <ValleyfieldEmailLayout
      preview="Thank you for getting in touch about hosting an event at Valleyfield."
      siteUrl={siteUrl}
    >
      <Heading
        as="h1"
        className="mx-0 mt-0 mb-5 text-[24px] font-semibold leading-[32px] text-foreground"
      >
        We have received your enquiry
      </Heading>

      <Text className="mx-0 mt-0 mb-4 text-[16px] leading-[26px] text-foreground">
        Hi {name},
      </Text>

      <Text className="mx-0 mt-0 mb-6 text-[16px] leading-[26px] text-foreground">
        Thank you for getting in touch about hosting an event at Valleyfield. We
        have received your enquiry and you can expect to receive a response in
        the coming weeks.
      </Text>

      <Section className="mb-6 border border-solid border-border bg-background px-5 py-4">
        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          Rough guest estimate
        </Text>
        <Text className="m-0 text-[15px] leading-[24px] text-foreground">
          {guestsLine}
        </Text>

        <Hr
          className="my-4 border-border"
          style={{ borderTopColor: "#c8d6c7" }}
        />

        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          Your message
        </Text>
        <Text className="m-0 whitespace-pre-line text-[15px] leading-[24px] text-foreground">
          {details}
        </Text>
      </Section>

      <Text className="m-0 text-[14px] leading-[22px] text-muted-foreground">
        If you would like to add anything further, simply reply to this email.
      </Text>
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
