# Lucarix UI

Lucarix UI is an npm monorepo for shared React and React Native components, design tokens, and icons.

**Local preview.** Use the workspace while the first npm release is in preparation. The documentation includes 78 reference pages covering 65 web components, 56 native components (49 shared names), and six charts. The landing page imports components, icons, charts and themes directly from the local packages.

Start in **Component Studio**. Try Motion, set the country on PhoneInput, or change the locale and decimal places on PercentageInput. Enable **Virtualize 500 teams** in Select or MultiSelect to test a large list. Try the two-step project form, change properties and use **Get code** for React or React Native. **Themes** exports a TypeScript configuration for both providers. **Icons** searches 64 shared designs and exports SVG or component code. Open **Try Component Studio** in the native demo to run the fields on a phone.

Choose **Customize a form** on the home page. Try an incomplete email, search for a team and change the label position. The React and React Native views generate code using the current settings. The preview runs locally and sends no invitations.

See the [field guide and roadmap](FIELD_GUIDE.md), [web fields](packages/ui/FOUNDATION.md#labels-feedback-and-search), [native fields](packages/native/FOUNDATION.md#labels-feedback-and-search) and [shared form bindings](packages/forms/README.md#one-form-for-lucarix-ui-and-lucarix-native).

## Workspace layout

| Path               | Purpose                                   |
| ------------------ | ----------------------------------------- |
| `apps/docs`        | Next.js documentation site                |
| `apps/web-demo`    | React playground                          |
| `apps/native-demo` | React Native CLI playground               |
| `packages/ui`      | `@lucarix/ui` React components            |
| `packages/native`  | `@lucarix/native` React Native components |
| `packages/tokens`  | `@lucarix/tokens` shared design tokens    |
| `packages/icons`   | `@lucarix/icons` shared icons             |
| `packages/hooks`   | `@lucarix/hooks` shared hooks             |
| `packages/charts`  | `@lucarix/charts` React and native charts |
| `packages/motion`      | [Fade, slide and scale transitions](packages/motion/README.md) for both platforms |
| `packages/forms`   | `@lucarix/forms` React and native forms   |

Use Node.js 24 (24.3 or newer) and npm 11. From the repository root, run `npm ci`, then `npm run build` and `npm run dev -w @lucarix/docs`. Build from the full checkout because the docs extract copyable code from both `apps/docs/app/web-examples.tsx` and `apps/native-demo/ReferenceExamples.tsx`.

The [tokens workspace](packages/tokens/README.md) supplies themes to the [React and Next.js provider](packages/ui/README.md) and [React Native provider](packages/native/README.md).

The [icons workspace](packages/icons/README.md) ships named outline icons through `@lucarix/icons` for React and `@lucarix/icons/native` for React Native.

The [hooks workspace](packages/hooks/README.md) shares state hooks across platforms and supplies the web and native preference hooks used by the theme providers.

Run `npm run verify` to build all packages, the web playground and documentation, then check types, lint and tests. It also runs the forms suite against the generated package exports. The documentation builds to `apps/docs/out` for local static hosting. For browser checks, run `npm run test:browser:install` once and `npm run test:browser` after a build.

| Local app          | Command                                   |
| ------------------ | ----------------------------------------- |
| Docs               | `npm run dev -w @lucarix/docs`            |
| React playground   | `npm run dev -w @lucarix/web-demo`        |
| Native Metro       | `npm run start -w @lucarix/native-demo`   |
| Android playground | `npm run android -w @lucarix/native-demo` |

Build the workspace packages before launching an app. See the [native playground guide](apps/native-demo/README.md) for Android and iOS commands.

The React playground includes interactive advanced examples for reporting, review workflows, media, and subscription management. See the [advanced web guide](packages/ui/ADVANCED.md).

Both playgrounds include reporting examples with shared SVG charts. See the [charts guide](packages/charts/README.md).

Choose **Try the forms** in either playground to edit report delivery settings with validation, repeatable recipients, and a save-and-retry flow. See the [forms guide](packages/forms/README.md).
