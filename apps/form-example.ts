import type { FormErrors, FormSubmitter } from "@lucarix/forms";

export interface Recipient {
  id: string;
  email: string;
}

export interface DeliveryValues {
  email: string;
  confirmation: string;
  weekly: boolean;
  recipients: Recipient[];
}

export const initialDelivery: DeliveryValues = {
  email: "",
  confirmation: "",
  weekly: false,
  recipients: [],
};

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateDelivery(
  values: Readonly<DeliveryValues>,
): FormErrors<DeliveryValues> {
  const fields: Partial<Record<keyof DeliveryValues, string>> = {};
  if (!isEmail(values.email)) fields.email = "Enter a valid delivery email.";
  if (!values.confirmation.trim())
    fields.confirmation = "Confirm the delivery email.";
  else if (
    values.email.trim().toLowerCase() !==
    values.confirmation.trim().toLowerCase()
  ) {
    fields.confirmation = "The email addresses must match.";
  }
  if (values.recipients.some(({ email }) => !isEmail(email))) {
    fields.recipients = "Enter an email for each additional recipient.";
  }
  return { fields };
}

export const saveDelivery: FormSubmitter<DeliveryValues> = async (
  values,
  { signal },
) => {
  await new Promise<void>((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, 350);
    signal.addEventListener("abort", finish, { once: true });
  });
  if (
    !signal.aborted &&
    values.email.trim().toLowerCase() === "blocked@example.test"
  ) {
    return { fields: { email: "This address cannot receive reports." } };
  }
};

export function savedRecipientCount(count: number) {
  return `Saved with ${count} additional recipient${count === 1 ? "" : "s"}.`;
}
