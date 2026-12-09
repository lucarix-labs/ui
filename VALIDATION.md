# v0.1.0 local validation

The foundation includes shared tokens, theme providers, 25 React components, 25 React Native components, static Next.js documentation, and working React and React Native CLI playgrounds. This report covers the Windows workspace with Node.js 24.22.3, npm 11.19.1, React Native 0.88.1, and Expo SDK 58.1.0.

## Workspace and browsers

- `npm run verify` built all three packages, the React playground, and the static documentation. All workspace type and lint checks and 65 tests passed. The test total includes 31 tokens, 17 web and 17 native tests.
- `npm test -w @lucarix/native -- --coverage` measured 91.81% statement, 93.16% line and 76.94% branch coverage for the native package. The native tests cover control interactions, accessibility states, themes, RTL and reduced motion.
- `npm run test:browser -- chrome edge firefox webkit` verified 25 documentation pages, search, the theme JSON download, responsive dark RTL layout, and dialog keyboard dismissal and toast feedback in the React playground. axe found no violations on the documentation home and dark RTL playground tested by this script. The earlier web phase also exercised server rendering and hydration in independent Next.js App and Pages Router consumers.
- `npm audit --omit=dev` reported zero production advisories. The full audit reported 19 moderate advisories in Jest and Builder Bob tooling and zero high or critical findings.

## Android and Expo

The React Native CLI playground built Android debug and release-mode APKs for x86_64. The release-mode APK uses SDK debug signing for local testing. It booted without Metro on an Android 14 emulator and passed the theme-switch, time zone selection, hardware Back dismissal, save, toast and history flow.

The debug-signed release test above is historical. Release signing now requires the local values in `apps/native-demo/.env.example`, supplied via `apps/native-demo/.env` or environment variables. From `apps/native-demo/android`, run:

```powershell
.\gradlew.bat :app:assembleDebug :app:assembleRelease -PreactNativeArchitectures=x86_64
```

From the repository root with an Android emulator running, substitute its serial from `adb devices`:

```powershell
.\apps\native-demo\scripts\smoke-android.ps1 -Serial emulator-5554
```

A clean Expo fixture installed the `@lucarix/native` and `@lucarix/tokens` tarballs, then exported the playground’s JavaScript bundles for both Android and iOS. The fixture used React 19.3.0 and React Native 0.88.1.

## Package contents

| Workspace         | Tarball bytes | Files |
| ----------------- | ------------: | ----: |
| `@lucarix/tokens` |         5,804 |    13 |
| `@lucarix/ui`     |        16,988 |    22 |
| `@lucarix/native` |        38,383 |    64 |

The native archive contains its JavaScript entry point, TypeScript declarations, license, and component guide. The runtime requires React and React Native as peers and uses `@lucarix/tokens` for its design system.

## Release checks still open

- Native iOS compilation, VoiceOver, Safari, TalkBack, physical-device checks and Expo device runtime tests.
- Visual regression baselines, Storybook and Maestro setup. The local browser and Android smoke commands above cover the flows exercised in this phase.
- A hosted run of the GitHub verification workflow, npm release approval and Trusted Publishing setup, and documentation deployment.
- The remaining extended component and package milestones after v0.1.0.

## Phase 2 icons

- The new `@lucarix/icons` workspace built an ESM package with separate web and native entry points. All 71 workspace tests passed, including six icon tests covering server-rendered markup, accessibility names, customization, and RTL transforms. Workspace TypeScript and ESLint checks passed.
- The production React playground and Next.js documentation built and passed the browser smoke test in Chrome and Edge. The test checks the directional preview in LTR and RTL, decorative markup in the clear-notes button, and the button’s behavior. axe reported no violations on the checked documentation screens.
- The debug-signed Android release-mode APK built with React Native’s New Architecture. On the Android 14 emulator, the theme button switched modes, the direction control visibly mirrored the arrow and updated its accessibility label, and the reset icon button restored the default time zone. Selection, Back dismissal, saving, toast feedback, and history passed as well.
- The 5,196-byte npm tarball contained ten files, including the two public entry points, their TypeScript declarations, and the license. A clean React 18 consumer rendered an icon without native dependencies. Vite removed unused icon artwork from its single-icon bundle.
- A clean Expo SDK 58.1.0 fixture installed the tarball and used Expo’s `react-native-svg` 15.16.0 version to export Android and iOS JavaScript bundles. Native iOS and on-device Expo runtime tests remain open.

From the repository root, reproduce the web checks with `npm run build` and `npm run test:browser -- chrome edge`. For Android, use the APK build and smoke commands above.

## Phase 2 hooks

- `@lucarix/hooks` has shared toggle, disclosure and debounce hooks, plus separate web and native preference exports. Seven new tests check stable actions, timer cancellation, browser subscriptions, and the SSR snapshot. The existing theme-provider tests exercise the shared preference code after the extraction.
- Chrome and Edge passed the React and Next.js playground checks. The delivery-note preview updated after typing and reset when cleared. Browser reduced-motion changes updated the theme’s motion tokens while the playground was running.
- The Android 14 emulator ran the debug-signed release-mode APK. Entering a delivery note updated the draft preview, reset cleared it, the shared toggle flipped the icon preview’s direction, and saving opened the confirmation toast.
- The 3,899-byte npm tarball contained the three JavaScript entry points, their TypeScript declarations, the README, the license, and the package manifest. The packed hooks rendered on the server with React 18 without installing React Native, and a single-hook Vite build removed unused hooks and platform adapters.
- An independent Expo SDK 58.1.0 app installed the tarball and exported Android and iOS JavaScript bundles. Native iOS and on-device Expo runtime tests remain open.
- The final `npm test` run passed all 78 workspace tests. An existing native selection test timed out while Gradle and other checks were running, then passed on its own and in the final run. Workspace type and lint checks and the npm lockfile check passed. The production advisory check reported zero findings.

## Phase 2 extended web

- `npm run verify` passed builds, TypeScript, ESLint, and all 85 tests. The seven new web tests include form values and reset, pagination, step state, date bounds, keyboard focus across a leap-day month boundary, and the calendar’s server snapshot.
- The Next.js static build generated 40 component reference pages. The React playground uses all 15 new components in its report scheduling and attachment workflow.
- Chrome, Edge, Firefox, and Playwright WebKit passed the local React workflow. The checks cover responsive grid layout, table filtering and pagination, slider keys, navigation and step selection, overlays and focus return, keyboard date selection in LTR and RTL, file picking, and drag-and-drop. axe reported zero violations on the documentation home and the two dark RTL playground pages. Safari on macOS remains untested.
- The first accessibility scan caught a missing main landmark in the standalone playground, which was fixed. The scans also run on fresh pages to avoid a Firefox automation crash triggered by accessing ARIA labels from two script worlds. [Playwright issue](https://github.com/microsoft/playwright/issues/44135)
- The 27,182-byte `@lucarix/ui` tarball contained 27 files, including the stylesheet, declarations, and extended guide. A clean React 18 consumer verified all 15 exports and rendered the calendar on the server. The npm lockfile check passed and the production audit reported zero advisories.

## Phase 2 extended React Native

- The React Native CLI playground includes all 15 extended components. The Android 14 emulator exercised report filtering and pagination, slider dragging, the dropdown and drawer, navigation, date help and selection, calendar month changes, and the system document picker. It selected a local text file, reviewed it in the bottom sheet, and cleared the selection. The foundation smoke test also passed on the Android release-mode build.
- The initial emulator review showed that the grid stacked cells at a width that could fit two columns. The updated APK uses explicit native cell widths, and the emulator smoke test confirmed that the report metrics rendered side by side.
- The workspace test run passed 95 tests, including 27 native tests. Ten new tests cover native accessibility state, search, picker cancellation and busy state, dates, pagination, grid layout, and overlays. Builder Bob, TypeScript, ESLint, and the npm lockfile checks passed. The production advisory check reported zero findings.
- The final `@lucarix/native` tarball contained 77 files and was 59,097 bytes. It included compiled JavaScript, TypeScript declarations, the license, and the extended guide. A clean Expo SDK 58.1.0 consumer installed the tarballs and exported Android and iOS JavaScript bundles with the slider peer and an Expo file-picker adapter.
- Native iOS compilation, Expo device runtime, and manual screen-reader tests remain open.

## Phase 2 advanced web

- The React playground uses all 16 advanced components across Reports, Workflow, Media, and Billing. The Next.js static build generated 56 component reference pages and loaded the same playground and local NASA/JPL images.
- `npm run verify` passed workspace builds, TypeScript, ESLint, and 104 tests. Nine advanced web tests cover data sorting and pagination, bounded rendering, command selection, tree keyboard navigation, accessible drag-and-drop alternatives, modal focus, resizing, pricing, and notifications.
- Chrome, Edge, Firefox, and Playwright WebKit passed the local React and Next.js checks. The browser suite exercised native card dragging, keyboard and pointer resizing, a 5,000-row virtual list, modal focus restoration, plan changes, and notification actions. axe reported zero violations in the audited pages and advanced examples. The Windows WebKit runner checks pointer resizing before simulating a native drag because the simulation can suppress the next pointer-down event.
- The 41,206-byte `@lucarix/ui` tarball contained 36 files, including the stylesheet, declarations, license, and advanced guide. An isolated React 18.3.1 consumer verified all 16 exports, server-rendered representative components, and type-checked the package declarations.
- Safari on macOS and manual screen-reader checks remain open.

## Phase 2 advanced React Native

- The React Native CLI playground uses all seven mobile components in the plan. The report inbox combines safe-area layout, an app bar, swipeable list rows, pull-to-refresh, an action sheet, and a keyboard-aware note form.
- `npm run verify` passed the workspace builds, TypeScript, ESLint, and 112 tests. The 35 native tests include eight new cases for inset mapping, keyboard viewport props, refresh events, accessible list and swipe actions, and sheet selection and cancellation.
- The standalone release-mode APK ran on an Android 14 emulator. The inbox smoke test verified the app bar and status inset, theme switching, pull-to-refresh, actions and Android Back dismissal, horizontal swipe in LTR and RTL, the row action button, and saving a note with the software keyboard open. The emulator checks led to distinct accessible names for each row action and height avoidance for the keyboard on edge-to-edge Android screens. The foundation smoke test passed on the same APK.
- The 68,289-byte `@lucarix/native` tarball contained 90 files, including the advanced guide, compiled JavaScript, and TypeScript declarations. An isolated Expo SDK 58.1.0 consumer exported Android and iOS JavaScript bundles using the final archive.
- Native iOS compilation, Expo device runtime, and manual screen-reader checks remain open.

## Phase 3 charts

- `@lucarix/charts` and `@lucarix/charts/native` export line, area, grouped bar, pie, donut and sparkline charts with shared geometry. The playgrounds pair the charts with a visible table or values list. The visual check caught duplicate default colors in the Ocean theme. The palette now removes repeated colors and the second line uses dashes.
- `npm run verify` passed workspace builds, TypeScript, ESLint, and 122 tests. Ten new tests cover signed and missing values, RTL geometry, theme colors, radial proportions, empty states, and React server rendering.
- Chrome, Edge, Firefox and Playwright WebKit passed the React and Next.js playground checks. The suite verified all six renderers, changes in the number of bars by period and series, dark theme colors, mirrored category geometry, and the data table. axe reported zero violations on the audited pages. The WebKit suite passed on rerun after its existing divider drag assertion failed once.
- The standalone React Native APK passed the chart flow on an Android 14 emulator. It exercised all six chart types, theme and RTL changes, the weekly values list, and return navigation.
- The 8,705-byte chart tarball contained 10 files, including separate web and native entry points, TypeScript declarations, the README, and the license. A clean React 18.3.1 consumer rendered all six charts on the server and type-checked the declarations. Its Sparkline-only build removed the unused chart renderers, and its dependency tree excluded React Native and React Native SVG.
- Expo SDK 58.1.0 with React Native 0.88.1 and React Native SVG 15.16.0 exported Android and iOS JavaScript bundles from the final archive. Native iOS compilation, device runtime in Expo, macOS Safari, and manual screen-reader checks remain open.

## Phase 3 forms

- `@lucarix/forms` shares typed form state, validation, submission, reset, and repeatable field operations. The React and React Native playgrounds use platform bindings for the same report delivery example. Its simulated save lets users exercise a field-level rejection and retry locally.
- Chrome, Edge, Firefox, and Playwright WebKit passed the React and Next.js smoke tests. The form flow covered required errors and input focus, email confirmation, adding and removing recipients, a rejected save, retry, and reset. axe reported zero violations, including the rendered error state at 360 pixels.
- The Android debug and release APK builds passed. The standalone release APK passed the same workflow on an Android 14 emulator, including native focus, software keyboard entry, the weekly summary switch, field-level save failure, retry, reset, and return navigation.
- Eleven forms tests passed, with 96.29% line coverage and 91.08% branch coverage. They cover async validation races, duplicate submissions, cancellation, reset, repeatable fields, platform bindings, and React server rendering.
- The workspace build, TypeScript checks, and ESLint passed. Across the workspace run and the isolated native rerun, all 133 tests passed. An existing native modal-selection test hit its 20-second timeout during the concurrent run. All 35 native tests passed on rerun.
- The 6,862-byte forms tarball contained 12 files, including declarations, web and native entry points, the guide, and the license. A clean React 18.3.1 app server-rendered the web input and passed strict type checking. The consumer had no React Native dependency.
- A clean Expo SDK 58.1.0 consumer with React Native 0.88.1 exported Android and iOS JavaScript bundles from the final archive. Native iOS compilation and runtime, Expo device runtime, macOS Safari, and manual screen-reader checks remain open.
- The production npm dependency audit reported zero vulnerabilities.
