# Lucarix UI field experience

Start with the **Customize a form** link on the home page. The form uses Lucarix controls, icons, tokens, hooks and form bindings. Enter an invalid address and open the team picker immediately. The error should appear below the email and the first click should still open the picker. Try the second page, search for a team, then change the accent, label position or validation timing. The React and React Native examples reflect those choices. Typed email addresses stay out of the generated code.

## Problems behind the design

| Reported problem | Design choice | Regression check |
| --- | --- | --- |
| [Material UI #16847](https://github.com/mui/material-ui/issues/16847) describes a label that does not fit an empty field. | An inside label has its own line. It can wrap without covering the value or placeholder. | Change label position with a populated field. Check the narrowest supported layout. |
| [Ant Design #55968](https://github.com/ant-design/ant-design/issues/55968) describes an option update that resets a search. | Keep the typed query separate from the page of results. Abort superseded requests and discard late responses. | Resolve a stale request after a newer one and verify that both the query and latest results survive. |
| [react-select #511](https://github.com/JedWatson/react-select/issues/511) describes labels disappearing during async loading. | Remember the selected option separately from the visible page. Seed `options` with the selected entry for an initially controlled remote value. | Pick a result from the second remote page, close the picker and read the trigger. |
| In the local demo, showing an error on blur moved the next control between pointer down and pointer up. | `reserveErrorSpace` keeps a line available for short feedback. Localized or longer messages can still expand. | Fill an invalid email and click the picker once in a real browser. |
| Brand coral was hard to read on muted dark table headings. | Keep the original coral focus indicator. Use the lighter coral for small dark-mode text. | Check primary text against each preset's background, surface and muted surface in both schemes. |

## Practical patterns

- For a single address, use `<Input type="email" label="Email" labelPlacement="inside" required />`. The default checks on blur and refreshes visible errors while editing. Use `messages` for translated feedback. Validate again at the receiving end.
- For a multi-field form, put the rule on `useForm` and spread `bindInput` or `bindSelect`. This centralizes focus, error timing, reset and submission. See the [forms guide](packages/forms/README.md).
- For a short web list, keep native HTML options. Use the array API to add search or paging. See the [web guide](packages/ui/FOUNDATION.md) and [native guide](packages/native/FOUNDATION.md).
- For a remote list, provide the application’s data source. A loader can adapt a typed service without embedding any specific backend in the components.

```tsx
import type { OptionPage, OptionRequest } from "@lucarix/hooks";

type Directory = (input: {
  text: string;
  offset: number;
  limit: number;
  signal: AbortSignal;
}) => Promise<{ rows: { id: string; name: string }[]; total: number }>;

export function teamLoader(search: Directory) {
  return async ({ query, page, pageSize, signal }: OptionRequest): Promise<OptionPage> => {
    const result = await search({
      text: query,
      offset: (page - 1) * pageSize,
      limit: pageSize,
      signal,
    });
    return {
      options: result.rows.map(row => ({ value: row.id, label: row.name })),
      total: result.total,
    };
  };
}
```

## Advanced controls

Open **Component Studio** on the documentation home page. Pick a component, change its properties, choose **Get code** and select the target framework. The project example keeps form entries local. Its code contains sample data and your design settings. The web canvas renders React. Seven native-only examples offer React Native code and a link to their reference.

| Control | Value and behavior |
| --- | --- |
| `CurrencyInput` | Use a decimal string such as `"12500.50"`. Select `currency`, `locale`, `fractionDigits` or `allowNegative`. Formatting happens on blur. The model retains exact digits, including intermediate editing states. Validate before saving. |
| `PercentageInput` | Use percentage points as a decimal string. A value of `"12.5"` means 12.5%. Set `min`, `max`, `fractionDigits` and `locale`. Defaults are 0 to 100 with two decimal places. |
| `PhoneInput` | Set `country="GB"` for national numbering rules. Explicit international numbers override the country. Valid input emits E.164. Incomplete input remains editable. With only `callingCode`, the existing prefix and digit checks still apply. Validation cannot establish ownership. |
| `OtpInput` | Set `length` from 1 to 12 and receive a string in `onComplete`. Paste, autofill and keyboard input share one accessible field. A leading zero survives. The application owns verification and expiry. |
| `PasswordInput` | Use `minLength`, `autoComplete`, `showLabel` and `hideLabel`. The password starts concealed. |
| `MultiSelect` | Supply a readonly string array, stable option values and optional `searchable`, `pageSize`, `loadOptions`, `maxSelected` and `clearable`. Disabled options remain locked. Selected labels survive remote page changes. Each web selection contributes an entry to `FormData.getAll(name)`. |
| `DateRangePicker` | Supply `{ start, end }` with YYYY-MM-DD strings or null. Choosing a start after an existing end clears that end. Customize `min`, `max`, `locale`, labels and clear action. Web forms can submit using `startName` and `endName`. |
| `FormErrorSummary` | Pass `items={form.summary}` to link errors to their fields. Bind focus targets when writing custom controls. |

`bindInput` gives the form ownership of validation. Put the matching rules in `useForm` when binding a formatted input, including a required rule when blanks are invalid. Use `currencyCodec({ currency, locale }).validate` for a canonical amount string.

## Large directories

Select and MultiSelect accept numbered pages with `{options, total}` or cursor pages with `{options, nextCursor}`. The first request has a null cursor. Return null for the last page. Each query starts a new cursor history. Forward the supplied AbortSignal to fetch so obsolete searches can stop work. Use the [web example](apps/docs/app/web-examples.tsx) or [native example](apps/native-demo/ReferenceExamples.tsx) for a working local directory.

Pages above 100 items render a window of options by default. Use `virtualized` to opt in on smaller pages, or pass false for wrapping web labels. Virtualized web rows default to 48 pixels and truncate long text. Native rows grow with text. Set `optionHeight` to adjust row size. Customize navigation with `nextLabel`, `previousLabel`, `retryLabel` and `pageLabel`. Cursor navigation passes null as the total page count to `pageLabel`.

## Remaining work

- Extend locale overrides to every built-in action. Test long translated labels, TalkBack, VoiceOver and keyboard focus with real users.
- Add domain examples for rejected files and expired codes, then test recovery on devices.
