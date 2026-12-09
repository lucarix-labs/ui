import { useId, useRef } from "react";
import { fieldArray, useForm } from "@lucarix/forms";
import type { FormField } from "@lucarix/forms";
import { bindTextField, bindToggleField } from "@lucarix/forms/web";
import {
  Alert,
  Button,
  Card,
  Heading,
  Input,
  Label,
  Stack,
  Switch,
  Text,
} from "@lucarix/ui";
import {
  initialDelivery,
  isEmail,
  saveDelivery,
  savedRecipientCount,
  validateDelivery,
} from "../../form-example";

const errorColor = { color: "var(--lucarix-color-danger)" };

function EmailField({
  field,
  label,
  id,
}: {
  field: FormField<string>;
  label: string;
  id: string;
}) {
  const errorId = `${id}-error`;
  return (
    <Stack gap="xs">
      <Label htmlFor={id}>{label}</Label>
      <Input
        {...bindTextField(field, { id, errorId })}
        type="email"
        autoComplete="off"
      />
      {field.error && (
        <Text id={errorId} size="sm" style={errorColor}>
          {field.error}
        </Text>
      )}
    </Stack>
  );
}

export function FormsPlayground() {
  const form = useForm({
    initialValues: initialDelivery,
    validate: validateDelivery,
  });
  const id = useId();
  const counter = useRef(0);
  const recipients = form.field("recipients");
  const list = fieldArray(recipients, (recipient) => recipient.id);
  const firstInvalidRecipient = list.rows.findIndex(
    ({ value }) => !isEmail(value.email),
  );
  const weeklyId = `${id}-weekly`;
  const recipientsErrorId = `${id}-recipients-error`;

  return (
    <section id="forms" aria-labelledby="forms-title">
      <Card>
        <Stack gap="md">
          <Heading as="h2" id="forms-title" size="lg">
            Forms playground
          </Heading>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void form.submit(saveDelivery);
            }}
          >
            <Stack gap="md">
              <EmailField
                field={form.field("email")}
                label="Delivery email"
                id={`${id}-email`}
              />
              <EmailField
                field={form.field("confirmation")}
                label="Confirm email"
                id={`${id}-confirmation`}
              />
              <Stack direction="row" gap="sm" align="center">
                <Switch
                  {...bindToggleField(form.field("weekly"), { id: weeklyId })}
                />
                <Label htmlFor={weeklyId}>Send a weekly summary</Label>
              </Stack>
              <Stack
                role="group"
                aria-labelledby={`${id}-recipients-heading`}
                gap="sm"
              >
                <Heading as="h3" id={`${id}-recipients-heading`} size="sm">
                  Additional recipients
                </Heading>
                {list.rows.map(({ key, value }, index) => {
                  const rowId = `${id}-recipient-${key}`;
                  const invalid =
                    Boolean(recipients.error) && !isEmail(value.email);
                  return (
                    <Stack key={key} gap="xs">
                      <Label htmlFor={rowId}>Recipient {index + 1} email</Label>
                      <Stack direction="row" gap="sm" wrap>
                        <Input
                          id={rowId}
                          type="email"
                          value={value.email}
                          {...(index === firstInvalidRecipient
                            ? { ref: recipients.setFocusTarget }
                            : {})}
                          aria-invalid={invalid || undefined}
                          aria-describedby={
                            invalid ? recipientsErrorId : undefined
                          }
                          onChange={(event) =>
                            list.replace(index, {
                              ...value,
                              email: event.currentTarget.value,
                            })
                          }
                          onBlur={recipients.blur}
                          style={{ flex: "1 1 12rem" }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => list.remove(index)}
                        >
                          Remove recipient {index + 1}
                        </Button>
                      </Stack>
                    </Stack>
                  );
                })}
                {recipients.error && (
                  <Text id={recipientsErrorId} size="sm" style={errorColor}>
                    {recipients.error}
                  </Text>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    counter.current += 1;
                    list.append({ id: String(counter.current), email: "" });
                  }}
                >
                  Add recipient
                </Button>
              </Stack>
              {form.errors.form && (
                <Alert tone="danger" heading="Unable to save">
                  {form.errors.form}
                </Alert>
              )}
              <Stack direction="row" gap="sm" wrap>
                <Button type="submit" loading={form.isSubmitting}>
                  Save report form
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.reset()}
                >
                  Reset form
                </Button>
              </Stack>
              <Text size="sm" role="status">
                {form.status === "success"
                  ? savedRecipientCount(form.values.recipients.length)
                  : form.status === "invalid"
                    ? "Review the highlighted fields."
                    : form.isDirty
                      ? "Unsaved changes"
                      : "No changes yet"}
              </Text>
            </Stack>
          </form>
        </Stack>
      </Card>
    </section>
  );
}
