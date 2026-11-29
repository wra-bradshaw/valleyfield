import {
  CheckCircleIcon,
  PaperPlaneTiltIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useCallback } from "react";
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
import { useContactForm } from "@/hooks/use-contact-form";
import { useTurnstile } from "@/hooks/use-turnstile";
import {
  CONTACT_LIMITS,
  formatGuestEstimate,
  GUEST_ESTIMATE,
} from "@/lib/contact";

interface ContactFormProps {
  turnstileSiteKey?: string;
}

export default function ContactForm({
  turnstileSiteKey = "",
}: ContactFormProps) {
  const {
    containerRef: turnstileRef,
    reset: resetTurnstile,
    loadFailed: turnstileLoadFailed,
  } = useTurnstile({
    siteKey: turnstileSiteKey,
    theme: "light",
    appearance: "interaction-only",
  });

  const {
    values,
    errors,
    submitError,
    submitting,
    submitted,
    setField,
    handleSubmit,
  } = useContactForm({
    turnstileSiteKey,
    onResetTurnstile: resetTurnstile,
  });

  const focusOnMount = useCallback((node: HTMLDivElement | null) => {
    node?.focus();
  }, []);

  if (submitted) {
    return (
      <Alert
        ref={focusOnMount}
        tabIndex={-1}
        variant="success"
        className="outline-none focus-ring"
      >
        <CheckCircleIcon className="size-4" weight="fill" />
        <AlertTitle>Thank you!</AlertTitle>
        <AlertDescription>
          Confirmation of your enquiry has been sent to {values.email.trim()}.
          You can expect to receive a response in the coming weeks.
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
          value={values.website}
          onChange={(e) => setField("website", e.target.value)}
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
            maxLength={CONTACT_LIMITS.nameMax}
            required
            disabled={submitting}
            value={values.name}
            onChange={(e) => setField("name", e.target.value)}
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
          {errors.name && (
            <FieldError id="contact-name-error">{errors.name}</FieldError>
          )}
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
            maxLength={CONTACT_LIMITS.emailMax}
            required
            disabled={submitting}
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />
          {errors.email && (
            <FieldError id="contact-email-error">{errors.email}</FieldError>
          )}
        </Field>

        <Field data-invalid={Boolean(errors.details) || undefined}>
          <FieldLabel htmlFor="contact-details">
            Explain what you are contacting about.
          </FieldLabel>
          <FieldDescription id="contact-details-description">
            Include relevant details about your event including approximate
            dates.
          </FieldDescription>
          <Textarea
            id="contact-details"
            name="details"
            rows={10}
            maxLength={CONTACT_LIMITS.detailsMax}
            className="min-h-72"
            required
            disabled={submitting}
            value={values.details}
            onChange={(e) => setField("details", e.target.value)}
            aria-invalid={Boolean(errors.details) || undefined}
            aria-describedby={
              errors.details
                ? "contact-details-description contact-details-error"
                : "contact-details-description"
            }
          />
          {errors.details && (
            <FieldError id="contact-details-error">{errors.details}</FieldError>
          )}
        </Field>

        <Field>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <FieldLabel id="contact-guests-label">
              Give us a rough guest estimate
            </FieldLabel>
            <span className="text-sm font-medium whitespace-nowrap tabular-nums text-foreground">
              {formatGuestEstimate(values.guests)}
            </span>
          </div>
          <Slider
            id="contact-guests"
            name="guests"
            aria-labelledby="contact-guests-label"
            min={GUEST_ESTIMATE.min}
            max={GUEST_ESTIMATE.max}
            step={GUEST_ESTIMATE.step}
            disabled={submitting}
            value={[values.guests]}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              if (typeof next === "number") setField("guests", next);
            }}
          />
          <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
            <span>{GUEST_ESTIMATE.min}</span>
            <span>{GUEST_ESTIMATE.max}</span>
          </div>
        </Field>
      </FieldGroup>

      {turnstileSiteKey && <div ref={turnstileRef} />}
      {turnstileLoadFailed && (
        <Alert variant="destructive">
          <WarningCircleIcon className="size-4" weight="fill" />
          <AlertTitle>Verification widget unavailable</AlertTitle>
          <AlertDescription>
            The verification check could not load. Please disable any script
            blocker for this site or refresh the page to try again.
          </AlertDescription>
        </Alert>
      )}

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
