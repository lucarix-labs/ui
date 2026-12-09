# LucarixUI

LucarixUI is an npm monorepo for shared React and React Native components, design tokens, and icons.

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
| `packages/forms`   | `@lucarix/forms` React and native forms   |

Use Node.js 24 LTS and npm 11. Run `npm install` from the repository root to link workspaces and install tooling from the shared lockfile.

The [tokens workspace](packages/tokens/README.md) supplies themes to the [React and Next.js provider](packages/ui/README.md) and [React Native provider](packages/native/README.md).

The [icons workspace](packages/icons/README.md) ships named outline icons through `@lucarix/icons` for React and `@lucarix/icons/native` for React Native.

The [hooks workspace](packages/hooks/README.md) shares state hooks across platforms and supplies the web and native preference hooks used by the theme providers.

Run `npm run verify` to build the packages, web playground and documentation, then check types, lint and tests. The documentation builds to `apps/docs/out` for local static hosting. For browser checks, run `npm run test:browser:install` once and `npm run test:browser` after a build. See [local validation](VALIDATION.md) for device and package checks.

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
