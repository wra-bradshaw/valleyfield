import {
  CheckCircleIcon,
  PaperPlaneTiltIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { type SyntheticEvent, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useTurnstile } from "@/hooks/use-turnstile";

interface FormErrors {
  name?: string;
  email?: string;
  details?: string;
}

interface ContactFormProps {
  turnstileSiteKey?: string;
}

export default function ContactForm({
  turnstileSiteKey = "",
}: ContactFormProps) {
  const { containerRef: turnstileRef, reset: resetTurnstile } = useTurnstile({
    siteKey: turnstileSiteKey,
    theme: "light",
    appearance: "interaction-only",
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [guests, setGuests] = useState(80);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!details.trim()) {
      nextErrors.details =
        "Please include some details about your event and approximate dates.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitError(null);
      setSubmitted(false);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const turnstileToken = String(
      formData.get("cf-turnstile-response") ?? "",
    ).trim();

    if (turnstileSiteKey && !turnstileToken) {
      setSubmitError("Please complete the verification check and try again.");
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          details: details.trim(),
          guests,
          website,
          turnstileToken,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        resetTurnstile();
        setSubmitError(
          data.error ??
            "Something went wrong while sending your enquiry. Please try again.",
        );
        return;
      }

      setSubmitted(true);
    } catch {
      resetTurnstile();
      setSubmitError(
        "Unable to reach the server right now. Please try again in a moment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Alert variant="success">
        <CheckCircleIcon className="size-4" weight="fill" />
        <AlertTitle>Thank you!</AlertTitle>
        <AlertDescription>
          Confirmation of your enquiry has been sent to {email.trim()}. You can
          expect to receive a response in the coming weeks.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {submitError && (
        <Alert variant="destructive">
          <WarningCircleIcon className="size-4" weight="fill" />
          <AlertTitle>Could not send enquiry</AlertTitle>
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <FieldGroup>
        <Field data-invalid={Boolean(errors.name) || undefined}>
          <FieldLabel htmlFor="contact-name">
            What is your full name?
          </FieldLabel>
          <Input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={submitting}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) {
                setErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.name) || undefined}
          />
          {errors.name && <FieldError>{errors.name}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.email) || undefined}>
          <FieldLabel htmlFor="contact-email">
            What is your email address?
          </FieldLabel>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={submitting}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.email) || undefined}
          />
          {errors.email && <FieldError>{errors.email}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.details) || undefined}>
          <FieldLabel htmlFor="contact-details">
            Explain what you are contacting about.
          </FieldLabel>
          <FieldDescription>
            Include all relevant details about your event including approximate
            dates.
          </FieldDescription>
          <Textarea
            id="contact-details"
            name="details"
            rows={10}
            className="min-h-72"
            required
            disabled={submitting}
            value={details}
            onChange={(e) => {
              setDetails(e.target.value);
              if (errors.details) {
                setErrors((prev) => ({ ...prev, details: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.details) || undefined}
          />
          {errors.details && <FieldError>{errors.details}</FieldError>}
        </Field>

        <Field>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <FieldLabel htmlFor="contact-guests">
              Give us a rough guest estimate
            </FieldLabel>
            <span className="text-sm font-medium whitespace-nowrap tabular-nums text-foreground">
              Around {guests} guests
            </span>
          </div>
          <Slider
            id="contact-guests"
            name="guests"
            aria-label="Rough guest estimate"
            min={10}
            max={150}
            step={5}
            disabled={submitting}
            value={[guests]}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              if (typeof next === "number") setGuests(next);
            }}
          />
          <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
            <span>10</span>
            <span>150</span>
          </div>
        </Field>
      </FieldGroup>

      {turnstileSiteKey && <div ref={turnstileRef} />}

      <div>
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner className="size-4" />
              Sending enquiry…
            </>
          ) : (
            <>
              <PaperPlaneTiltIcon className="size-4" />
              Send enquiry
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
