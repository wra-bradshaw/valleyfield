import { type SyntheticEvent, useState } from "react";
import {
  CONTACT_API_PATH,
  CONTACT_MESSAGES,
  type ContactApiResponse,
  type ContactFieldErrors,
  type ContactFormValues,
  GUEST_ESTIMATE,
  validateContactFields,
} from "@/lib/contact";
import { TURNSTILE_RESPONSE_FIELD } from "@/lib/turnstile-config";

interface UseContactFormOptions {
  turnstileSiteKey: string;
  onResetTurnstile: () => void;
}

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  details: "",
  guests: GUEST_ESTIMATE.defaultValue,
  website: "",
};

export function useContactForm({
  turnstileSiteKey,
  onResetTurnstile,
}: UseContactFormOptions) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function setField<K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateContactFields(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitError(null);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const turnstileToken = String(
      formData.get(TURNSTILE_RESPONSE_FIELD) ?? "",
    ).trim();

    if (turnstileSiteKey && !turnstileToken) {
      setSubmitError(CONTACT_MESSAGES.missingTurnstile);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch(CONTACT_API_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          details: values.details.trim(),
          guests: values.guests,
          website: values.website,
          turnstileToken,
        }),
      });

      const data = (await response
        .json()
        .catch(() => null)) as ContactApiResponse | null;

      if (!response.ok) {
        onResetTurnstile();
        setSubmitError(
          data && !data.ok ? data.error : CONTACT_MESSAGES.sendRetry,
        );
        return;
      }

      setSubmitted(true);
    } catch {
      onResetTurnstile();
      setSubmitError(CONTACT_MESSAGES.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  return {
    values,
    errors,
    submitError,
    submitting,
    submitted,
    setField,
    handleSubmit,
  };
}
