import { Heading, Hr, Link, Section, Text } from "react-email";
import { ValleyfieldEmailLayout } from "./layout";

export interface ContactEnquiryEmailProps {
  name: string;
  email: string;
  guestsLine: string;
  details: string;
  siteUrl?: string;
}

export function ContactEnquiryEmail({
  name,
  email,
  guestsLine,
  details,
  siteUrl,
}: ContactEnquiryEmailProps) {
  return (
    <ValleyfieldEmailLayout
      preview={`New event enquiry from ${name} (${guestsLine})`}
      siteUrl={siteUrl}
    >
      <Heading
        as="h1"
        className="mx-0 mt-0 mb-5 text-[24px] font-semibold leading-[32px] text-foreground"
      >
        New event enquiry
      </Heading>

      <Section className="mb-6 border border-solid border-border bg-background px-5 py-4">
        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          Name
        </Text>
        <Text className="mx-0 mt-0 mb-3 text-[15px] leading-[24px] text-foreground">
          {name}
        </Text>

        <Text className="mx-0 mt-0 mb-1 text-[13px] font-semibold leading-[20px] text-muted-foreground">
          Email
        </Text>
        <Text className="mx-0 mt-0 mb-3 text-[15px] leading-[24px] text-foreground">
          <Link href={`mailto:${email}`} className="text-primary underline">
            {email}
          </Link>
        </Text>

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
          Event details
        </Text>
        <Text className="m-0 whitespace-pre-line text-[15px] leading-[24px] text-foreground">
          {details}
        </Text>
      </Section>

      <Text className="m-0 text-[13px] leading-[20px] text-muted-foreground">
        Reply directly to this email to respond to {name}.
      </Text>
    </ValleyfieldEmailLayout>
  );
}

ContactEnquiryEmail.PreviewProps = {
  name: "Clara Vance",
  email: "clara@example.com",
  guestsLine: "Around 90 guests",
  details:
    "We are hoping to host a late autumn garden wedding in May next year, with ceremony on the lawn and dinner in the Coach House.\n\nWe would love to arrange a visit to see the grounds.",
} satisfies ContactEnquiryEmailProps;

export default ContactEnquiryEmail;
