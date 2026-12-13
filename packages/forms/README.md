# @lucarix/forms

Typed form state, validation, repeatable fields, and submissions for React 18 and 19, Next.js, and React Native. The controller has a React peer dependency. Use the platform binding with standard inputs or Lucarix components that forward their input refs.

```sh
npm install @lucarix/forms
```

## One form for Lucarix UI and Lucarix Native

The following hook works with the inputs from either library. Import `textRule` from the separate hooks package only if you want its built-in text checks.

```tsx
import { bindInput, bindSelect, useForm } from "@lucarix/forms";
import { textRule } from "@lucarix/hooks";

export function useInvite() {
  const form = useForm({
    initialValues: { email: "", team: null as string | null },
    mode: "blur",
    rules: {
      email: textRule({ type: "email", required: true }),
      team: value => value ? undefined : "Choose a team.",
    },
  });
  return {
    form,
    email: bindInput(form.field("email")),
    team: bindSelect(form.field("team")),
  };
}
```

Spread `email` onto `<Input type="email" label="Work email" {...email} />` and `team` onto `<Select label="Team" options={teams} {...team} />`. Use `form.submit(save)` in your submit handler. Use `noValidate` on the web form to let the controller handle invalid submissions. The input binding sets manual validation to avoid duplicate errors. The picker reports a cleared value as null. Both bindings register focus targets.

Each rule gets `(value, values, { signal })`. It can return a message, return nothing or resolve asynchronously. A validation pass runs the rules concurrently over the current snapshot and then calls the optional form-wide `validate`. Field rules take precedence if both return a message for the same field. Pass the signal into remote checks. In change mode a changed field becomes touched unless the caller supplies `{ touch: false }`.

## React and Next.js

```tsx
"use client";

import { useId } from "react";
import { useForm } from "@lucarix/forms";
import type { FormSubmitter } from "@lucarix/forms";
import { bindTextField, bindToggleField } from "@lucarix/forms/web";

type Delivery = { email: string; weekly: boolean };

export function DeliveryForm({ save }: { save: FormSubmitter<Delivery> }) {
  const form = useForm<Delivery>({
    initialValues: { email: "", weekly: false },
    validate: ({ email }) => {
      if (!email.trim())
        return { fields: { email: "Enter a delivery email." } };
    },
  });
  const id = useId();
  const errorId = `${id}-error`;
  const email = form.field("email");

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit(save);
      }}
    >
      <label htmlFor={id}>Delivery email</label>
      <input {...bindTextField(email, { id, errorId })} type="email" />
      {email.error && <p id={errorId}>{email.error}</p>}
      <label>
        <input
          type="checkbox"
          {...bindToggleField(form.field("weekly"), { id: `${id}-weekly` })}
        />
        Send a weekly summary
      </label>
      {form.errors.form && <p role="alert">{form.errors.form}</p>}
      <button type="submit" disabled={form.isSubmitting}>
        Save
      </button>
      <button type="button" onClick={() => form.reset()}>
        Reset
      </button>
      <p role="status">{form.status === "success" ? "Saved." : ""}</p>
    </form>
  );
}
```

Use a unique `id` for each input. Pass `hintId` and `errorId` for rendered description and error text. The binding associates the current error with its input. [W3C form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/)

## React Native

```tsx
import { Button, Switch, Text, TextInput, View } from "react-native";
import { useForm } from "@lucarix/forms";
import type { FormSubmitter } from "@lucarix/forms";
import { bindTextField, bindToggleField } from "@lucarix/forms/native";

type Delivery = { email: string; weekly: boolean };

export function DeliveryForm({ save }: { save: FormSubmitter<Delivery> }) {
  const form = useForm<Delivery>({
    initialValues: { email: "", weekly: false },
    validate: ({ email }) => {
      if (!email.trim())
        return { fields: { email: "Enter a delivery email." } };
    },
  });
  const email = form.field("email");

  return (
    <View>
      <Text>Delivery email</Text>
      <TextInput
        {...bindTextField(email, { label: "Delivery email" })}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {email.error && (
        <Text accessibilityLiveRegion="polite">{email.error}</Text>
      )}
      <Text>Send a weekly summary</Text>
      <Switch
        {...bindToggleField(form.field("weekly"), {
          label: "Send a weekly summary",
        })}
      />
      <Button
        title="Save"
        disabled={form.isSubmitting}
        onPress={() => void form.submit(save)}
      />
      <Button title="Reset" onPress={() => form.reset()} />
      <Text accessibilityLiveRegion="polite">
        {form.errors.form ?? (form.status === "success" ? "Saved." : "")}
      </Text>
    </View>
  );
}
```

## Validation, submission, and reset

- `useForm` accepts a plain object of initial values. `field(name)` provides the controlled value, error, touched and dirty state, setters, and focus registration. Use immutable updates and `updateValue` when the next value depends on the current value.
- `mode` controls validation before the first submit. The default is `"blur"`. Choose `"change"` for every edit or `"submit"` to defer validation. Edits after a submit revalidate. Field errors display after touch or a submit attempt. Call `validate()` for the complete errors, or read `errors.form` for a form-level message.
- A validator or submitter can return `{ fields: { email: "Message" }, form: "Message" }` or resolve without errors. An invalid submit focuses the first registered field with an error. Use `isSubmitting` for the save button and `status` for user feedback.
- Validators and submitters receive an `AbortSignal`. Pass it to asynchronous work that supports cancellation. Reset cancels validation and submission. Edits discard responses for older values, and duplicate submits return `"busy"` while a submit is in flight.
- `reset()` restores the current baseline and clears errors, touched state and submission status. `reset(savedValues)` establishes a new baseline after loading or saving. A successful submit preserves edit history until you reset.

## Steps, conditions and error summaries

```tsx
import { bindInput, bindMultiSelect, useForm } from "@lucarix/forms";

export function useProject() {
  const form = useForm({
    initialValues: { title: "", teams: [] as readonly string[], sms: false, phone: "" },
    steps: [
      { id: "project", label: "Project", fields: ["title", "teams"] },
      { id: "updates", label: "Updates", fields: ["sms", "phone"] },
    ],
    visibleWhen: { phone: values => values.sms },
    rules: {
      title: value => value.trim() ? undefined : "Enter a title.",
      teams: values => values.length ? undefined : "Choose a team.",
      phone: value => /^\+[1-9]\d{7,14}$/.test(value) ? undefined : "Include a country code.",
    },
  });
  return { form, title: bindInput(form.field("title")), teams: bindMultiSelect(form.field("teams")) };
}
```

Give each step a unique ID. Render the current step using `form.step?.id` and individual fields with `form.isVisible(name)`. A step's optional `when(values)` skips the entire step. `nextStep()` marks visible fields in that step touched, checks their rules and resolves to true only when it advances. `previousStep()` keeps edits. `submit(save)` checks every visible step and the form-level validator. A submission can route the user back to the field with a server error.

Render `<FormErrorSummary items={form.summary} />` inside the platform theme and show `form.errors.form` separately. Bindings register focus targets. For a custom control, connect its ref to `field.setFocusTarget`. Hidden values stay in memory and in the submit snapshot so users can change their minds. Explicitly omit inapplicable properties when building the API request.

## Repeatable fields

Import `fieldArray` from `@lucarix/forms` and pass an array field and a key function, such as `fieldArray(form.field("recipients"), (recipient) => recipient.id)`. Render each `rows` entry with its `key`. Keep the ID stable across edits and reordering. Use `append`, `replace`, `remove`, and `move` to edit the array. Return a field error for the array in your validator and register a row input with `setFocusTarget` to focus it after an invalid submit.

Both Lucarix playgrounds include a runnable example under **Try the forms**.
