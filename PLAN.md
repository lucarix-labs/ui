# **Lucarix UI — Complete development plan**

Build a unified, open-source UI ecosystem under **Lucarix Labs**, supporting web and mobile application development.

## **1. Project overview**

| Property         | Details                                                                      |
| ---------------- | ---------------------------------------------------------------------------- |
| Product          | Lucarix UI                                                                   |
| Company          | LUCARIX                                                                      |
| GitHub           | [lucarix-labs/ui](https://github.com/lucarix-labs/ui?utm_source=chatgpt.com) |
| npm organization | [@lucarix](https://www.npmjs.com/org/lucarix?utm_source=chatgpt.com)         |
| Documentation    | `ui.lucarix.com`                                                             |
| Local project    | `C:\Lucarix\LucarixUI`                                                       |
| License          | MIT                                                                          |
| Distribution     | Public npm packages                                                          |
| Target market    | Global software developers                                                   |
| Initial release  | v0.1.0                                                                       |
| Stable release   | v1.0.0                                                                       |

## **2. Supported platforms**

| Platform                   | Support target         |
| -------------------------- | ---------------------- |
| React.js                   | Yes                    |
| Next.js App Router         | Yes                    |
| Next.js Pages Router       | Yes                    |
| React Native CLI — Android | Yes                    |
| React Native CLI — iOS     | Yes                    |
| Expo — Android/iOS         | Yes                    |
| TypeScript                 | Yes                    |
| JavaScript                 | Yes                    |
| Tailwind CSS               | Optional compatibility |
| React Native Web           | Future evaluation      |
| Angular / Vue / Svelte     | Future expansion       |

## **3. npm package ecosystem**

| Package           | Purpose                       | Release |
| ----------------- | ----------------------------- | ------- |
| `@lucarix/tokens` | Shared design system          | Phase 1 |
| `@lucarix/ui`     | React and Next.js UI          | Phase 1 |
| `@lucarix/native` | React Native UI               | Phase 1 |
| `@lucarix/icons`  | Web and native icons          | Phase 2 |
| `@lucarix/hooks`  | Reusable React hooks          | Phase 2 |
| `@lucarix/charts` | Charts and visualization      | Phase 3 |
| `@lucarix/forms`  | Advanced form utilities       | Phase 3 |
| `@lucarix/motion` | Animations                    | Phase 3 |
| `@lucarix/editor` | Rich text editor              | Phase 4 |
| `@lucarix/cli`    | Setup and theme configuration | Phase 4 |

Core packages will remain free and open source.

## **4. Technology stack**

| Area                      | Technology                                           |
| ------------------------- | ---------------------------------------------------- |
| Language                  | TypeScript — strict mode                             |
| Runtime                   | Node.js 24 LTS                                       |
| Package manager           | npm Workspaces                                       |
| Web framework             | React                                                |
| Mobile framework          | React Native CLI                                     |
| Web styling               | CSS Modules + CSS variables                          |
| Native styling            | React Native StyleSheet                              |
| Accessible web primitives | Radix UI                                             |
| Web library build         | Vite library mode                                    |
| Native library build      | React Native Builder Bob                             |
| Documentation             | Next.js                                              |
| Component development     | Storybook for web                                    |
| Unit testing              | Vitest / Jest                                        |
| Component testing         | React Testing Library / React Native Testing Library |
| Browser testing           | Playwright                                           |
| Mobile testing            | Maestro                                              |
| Accessibility testing     | axe-core                                             |
| Code quality              | ESLint + Prettier                                    |
| Version management        | Changesets                                           |
| CI/CD                     | GitHub Actions                                       |
| npm authentication        | Trusted Publishing — OIDC                            |
| Hosting                   | Cloudflare                                           |

Node.js 24 remains an LTS release. npm Trusted Publishing requires npm CLI 11.5.1 or newer and Node.js 22.14.0 or newer.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://nodejs.org\&sz=32)

Node.js Releases+1



## **5. Complete project structure**

```
LucarixUI/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   └── publish.yml
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── .changeset/
├── apps/
│   ├── docs/
│   ├── web-demo/
│   └── native-demo/
├── packages/
│   ├── tokens/
│   │   ├── src/
│   │   ├── tests/
│   │   └── package.json
│   ├── ui/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── providers/
│   │   │   ├── hooks/
│   │   │   ├── styles/
│   │   │   ├── utils/
│   │   │   └── index.ts
│   │   ├── tests/
│   │   ├── stories/
│   │   └── package.json
│   └── native/
│       ├── src/
│       │   ├── components/
│       │   ├── providers/
│       │   ├── hooks/
│       │   ├── styles/
│       │   ├── utils/
│       │   └── index.ts
│       ├── tests/
│       └── package.json
├── AGENTS.md
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── package-lock.json
├── tsconfig.base.json
├── eslint.config.mjs
└── .gitignore
```

## **6. Project creation and installation commands**

Since you have already started the root project, **do not clone or initialize it again**.

### **Environment verification**

```
cd C:\Lucarix\LucarixUI

node -v
npm -v
git --version
java -version

npm view react version
npm view react-native version
npm view next version
npm view vite version
```

### **Install shared dependencies**

```
npm install -D typescript prettier eslint @changesets/cli
npm install -D vitest @playwright/test
npm install -D @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event axe-core
```

If Changesets has not already been initialized:

```
npx changeset init
```

### **Create Next.js documentation website**

```
npx create-next-app@latest apps/docs --ts --eslint --app --src-dir --use-npm --no-tailwind --skip-install --disable-git --yes
```

### **Create React playground**

```
npx create-vite@latest apps/web-demo --template react-ts
```

Skip automatic dependency installation if prompted; manage dependencies from the monorepo root.

### **Create React Native CLI playground**

```
cd apps

npx @react-native-community/cli@latest init LucarixNativeDemo --skip-install --skip-git-init true --pm npm

Rename-Item LucarixNativeDemo native-demo

cd ..
```

The React Native Community CLI is the official supported approach for creating applications without Expo. React Native 0.88.x and 0.87.x are currently in active support as of November 29, 2026.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://reactnative.dev\&sz=32)

React Native+2



### **Initialize npm packages**

```
foreach ($p in @("tokens", "ui", "native")) {
    New-Item -ItemType Directory -Force "packages/$p/src"
    Push-Location "packages/$p"

    if (!(Test-Path "package.json")) {
        npm init -y
        npm pkg set "name=@lucarix/$p" "version=0.1.0" "license=MIT" "publishConfig.access=public"
        npm pkg delete main scripts.test
    }

    Pop-Location
}
```

### **Web package dependencies**

```
npm install -D -w @lucarix/ui vite @vitejs/plugin-react
npm install -w @lucarix/ui clsx
npm install -w @lucarix/ui @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-popover
npm install -w @lucarix/ui @radix-ui/react-select @radix-ui/react-tabs @radix-ui/react-tooltip
npm install -w @lucarix/ui @radix-ui/react-switch @radix-ui/react-checkbox
```

### **Native package dependencies**

```
npm install -D -w @lucarix/native react-native-builder-bob
```

Codex should configure Builder Bob, Metro, Gradle workspace paths, peer dependencies and compatible React versions before native builds. Builder Bob supports compiled JavaScript and TypeScript declarations.&#x20;

[image](https://www.google.com/s2/favicons?domain=http://oss.callstack.com\&sz=32)

Create and build React Native libraries



```
npm install
npx playwright install
```

Do not install Expo, React Native SVG, Reanimated or Gesture Handler as mandatory core dependencies unless a component genuinely requires them.

## **7. Component catalog**

The following is the proposed full library roadmap, not just a basic collection of buttons and inputs.

| Category      | Components                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| Layout        | Container, Box, Stack, Grid, Flex, Center, Divider, Spacer, AspectRatio                                |
| Typography    | Text, Heading, Label, Code, Blockquote, Link, Highlight                                                |
| Buttons       | Button, IconButton, ButtonGroup, LoadingButton, ToggleButton, FloatingActionButton                     |
| Forms         | Input, Textarea, PasswordInput, NumberInput, SearchInput, OTPInput, FileInput                          |
| Selection     | Checkbox, Radio, Switch, Select, MultiSelect, Combobox, Autocomplete, Slider, RangeSlider              |
| Date and time | Calendar, DatePicker, DateRangePicker, TimePicker, DateTimePicker                                      |
| Data display  | Table, DataGrid, Card, Avatar, AvatarGroup, Badge, Chip, Tag, List, Timeline, Statistic                |
| Feedback      | Alert, Toast, Snackbar, Spinner, Skeleton, ProgressBar, CircularProgress, EmptyState, ErrorState       |
| Navigation    | Navbar, Sidebar, Breadcrumb, Tabs, Pagination, Stepper, BottomNavigation, NavigationMenu               |
| Overlays      | Dialog, AlertDialog, Modal, Drawer, BottomSheet, Tooltip, Popover, DropdownMenu, ContextMenu           |
| Disclosure    | Accordion, Collapsible, ExpandableCard                                                                 |
| Media         | Carousel, Image, ImageGallery, ImagePreview, ImageZoom                                                 |
| Advanced      | CommandPalette, FileUpload, DragAndDrop, KanbanBoard, TreeView, VirtualList, SplitPane, ResizablePanel |
| SaaS          | PricingCard, PricingTable, FeatureComparison, SubscriptionCard, ActivityFeed, NotificationCenter       |
| Mobile        | AppBar, SafeArea, ListItem, SwipeableRow, ActionSheet, PullToRefresh, KeyboardAwareContainer           |

Some components will be platform-specific, such as native bottom sheets and web resize panels.

## **8. Release roadmap**

**v0.1.0 — Foundation**

Design tokens, theme providers and approximately 25 core components across supported platforms.

**v0.2.0 — Extended components**

Forms, navigation, overlays, feedback, icons and reusable hooks.

**v0.5.0 — Advanced UI**

Data grids, calendars, file uploads, SaaS components and advanced mobile interactions.

**v1.0.0 — Stable release**

Validated compatibility, stable APIs, complete documentation, accessibility and performance testing.

## **9. Architecture**

**@lucarix/tokens**

Colors · Typography · Spacing · Themes

**@lucarix/ui**

DOM · CSS · Radix

**@lucarix/native**

Native · StyleSheet

React

Next.js

RN CLI

Expo

**ui.lucarix.com**

Documentation · Examples · Playground · Installation

Share design tokens, component conventions and platform-independent utilities. Keep web and native rendering implementations separate.

Next.js interactive component entry points must preserve `"use client"` directives through the library build.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://nextjs.org\&sz=32)

Next.js



## **10. Design system**

Support unlimited custom themes in addition to built-in presets.

### **Proposed theme playground**

Lucarix

Minimal

Midnight

Ocean

Emerald

Sunset

Corner radius

4px12px24px

**Component preview**

Active

Total revenue

# **$24,850.00**

+12.8% this month

developer\@lucarix.com

Enable notifications

Primary action

Secondary action

Interactive design concept. This is not the implemented npm library.

Every component should support appropriate variants, sizes, colors, disabled states, loading states, custom styling, responsive behavior, keyboard navigation and accessibility.

Additional design requirements include RTL languages, reduced motion, native font scaling, system theme detection, density settings and customizable animation tokens.

## **11. Documentation website**

**URL:** `https://ui.lucarix.com`

| Section          | Features                                     |
| ---------------- | -------------------------------------------- |
| Home             | Product introduction and component previews  |
| Getting started  | React, Next.js, RN CLI and Expo installation |
| Components       | Individual component documentation           |
| Playground       | Interactive properties and live previews     |
| Theme builder    | Customize and export design tokens           |
| Templates        | Dashboard, SaaS and mobile layouts           |
| Examples         | Real-world implementation examples           |
| Accessibility    | Keyboard and screen-reader guidance          |
| API reference    | Props, types, events and defaults            |
| Changelog        | Version history                              |
| Roadmap          | Upcoming features                            |
| Contributing     | Open-source contribution guide               |
| AI documentation | `llms.txt` and structured usage examples     |

Use Lucarix branding and deploy the documentation as a static Next.js export on Cloudflare Workers static assets. This avoids requiring an application server for documentation.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developers.cloudflare.com\&sz=32)

Cloudflare Pages docs+1



## **12. Complete AGENTS.md**

Replace the previously provided `AGENTS.md` with this consolidated version.

```

# LUCARIX UI — DEVELOPMENT INSTRUCTIONS

## Mission
Build a production-quality, MIT-licensed, open-source
UI ecosystem for React, Next.js, React Native CLI
and Expo under Lucarix Labs.

## Project
- GitHub: lucarix-labs/ui
- npm scope: @lucarix
- Website: ui.lucarix.com
- Initial version: 0.1.0
- Stable target: 1.0.0

## Packages
- @lucarix/tokens: platform-independent design tokens.
- @lucarix/ui: React and Next.js components.
- @lucarix/native: Android and iOS components.

Future packages:
icons, hooks, charts, forms, motion, editor and cli.

## Architecture
- npm Workspaces with a single root lockfile.
- Node.js 24 LTS and compatible npm 11.x.
- Strict TypeScript.
- Vite library mode for web.
- React Native Builder Bob for native.
- CSS Modules and CSS variables for web.
- React Native StyleSheet for mobile.
- Radix primitives where appropriate.
- Shared tokens, separate rendering implementations.
- Next.js static documentation.
- React and React Native CLI demonstration apps.
- Expo compatibility test fixture.
- Changesets and GitHub Actions.

## Development Rules
- Inspect existing files before making changes.
- Verify current dependencies and compatibility.
- Use stable versions and commit the lockfile.
- Do not blindly upgrade framework dependencies.
- Never bundle React or React Native into libraries.
- Declare framework packages as peer dependencies.
- Preserve Next.js client component boundaries.
- Validate SSR, hydration and server-safe imports.
- Support React Native New Architecture.
- No mandatory Tailwind or Expo dependency.
- No required backend, API keys or paid services.
- No telemetry or unnecessary network requests.
- No placeholder implementations or fake data in APIs.
- Avoid unnecessary runtime dependencies.
- Use semantic versioning and documented public APIs.
- Keep imports and package exports tree-shakable
  where supported.
- Ensure published CSS is not removed by tree-shaking.

## Component Standards
- Consistent, typed and composable APIs.
- Controlled and uncontrolled behavior where applicable.
- Multiple sizes, colors and variants.
- Custom styles, themes and design tokens.
- Light, dark and system themes.
- RTL and reduced-motion support.
- Keyboard and screen-reader accessibility.
- Target WCAG 2.2 AA for web components.
- Support native font scaling and touch accessibility.
- Loading, disabled, focus and error states.
- Platform-specific behavior where necessary.
- Avoid copying proprietary designs or unlicensed assets.

## Component Roadmap
Foundation:
Button, IconButton, Input, Textarea, Checkbox,
Radio, Switch, Select, Card, Avatar, Badge,
Text, Heading, Label, Stack, Container, Divider,
Spinner, Skeleton, Progress, Alert, Dialog,
Tabs, Accordion and Toast.

Extended:
Grid, Slider, Tooltip, Popover, Dropdown,
Drawer, BottomSheet, Calendar, DatePicker,
Table, Pagination, Stepper, FileUpload,
NavigationMenu and SearchInput.

Advanced:
DataGrid, CommandPalette, KanbanBoard, TreeView,
VirtualList, Carousel, ImageGallery, SplitPane,
PricingTable and SaaS dashboard components.

Prioritize quality over component count.
Document platform-specific components separately.

## Documentation
Every component requires:
- Description and installation.
- Working usage examples.
- Props and TypeScript types.
- Variants, sizes and states.
- Accessibility guidance.
- Platform compatibility.
- Known limitations.

Build a modern documentation site with live previews,
search, theme builder, examples and changelog.
Use Lucarix branding.
Generate SEO metadata, sitemap, robots.txt and llms.txt.

## Testing
- Vitest for shared tokens and web logic.
- React Testing Library for web components.
- Jest and React Native Testing Library for mobile.
- Playwright for browser and Next.js integration.
- Maestro for native end-to-end tests.
- axe-core for web accessibility.
- Visual regression tests.
- Test keyboard interactions and screen readers.
- Test Android and iOS release builds.
- Test Expo compatibility independently.
- Validate package exports and TypeScript declarations.
- Install packed tarballs in clean consumer apps.
- Verify no duplicate React instances.
- Report all failed, skipped or untested checks.

## Security
- Never commit credentials or access tokens.
- Review dependencies and licenses.
- Avoid unsafe HTML injection and eval.
- Publish only required package files.
- Maintain SECURITY.md and contribution guidelines.
- Use least-privilege CI permissions.

## CI/CD
Pull requests must pass:
- Clean npm installation.
- Type checking.
- Linting and formatting.
- Unit and integration tests.
- Production package builds.
- Documentation build.
- Package validation.

Use Changesets for releases.
Use npm Trusted Publishing with GitHub OIDC.
Do not publish automatically without owner approval.

## Execution
1. Inspect and configure the monorepo.
2. Verify dependencies and framework compatibility.
3. Build shared design tokens.
4. Build theme providers.
5. Implement foundation web components.
6. Implement foundation native components.
7. Build documentation and playgrounds.
8. Run compatibility and accessibility tests.
9. Validate packaged artifacts.
10. Document release readiness and remaining issues.

Complete each phase and validate before advancing.
Do not claim production readiness without evidence.
Do not publish npm packages or deploy publicly without
explicit owner approval.

```

## **13. Initial Codex development prompt**

Read AGENTS.md and inspect the complete LucarixUI repository. Act as a senior open-source library architect, React developer, React Native developer, accessibility engineer and QA engineer.

Implement Lucarix UI v0.1.0 according to the defined architecture and foundation component catalog.

Verify all dependency versions, workspace configurations, peer dependencies, Metro resolution, package exports, Next.js compatibility and build tooling before implementation.

Build the shared design token system, web and native theme providers, foundation components, documentation website, demonstration applications and automated tests.

Ensure components have genuine functionality, modern designs, consistent APIs, accessibility and complete documentation.

Run all available builds and tests. Fix identified failures and validate actual npm tarball installations in clean consumer applications.

Maintain a development checklist and provide a final report covering completed components, test results, build results, package sizes, compatibility, known limitations and remaining work.

Do not publish to npm or deploy publicly without explicit approval.

## **14. Testing and acceptance criteria**

| Test                         | Required result                        |
| ---------------------------- | -------------------------------------- |
| TypeScript                   | Zero type errors                       |
| ESLint                       | Zero errors                            |
| Web production build         | Pass                                   |
| Next.js SSR and hydration    | Pass                                   |
| React playground             | Pass                                   |
| Native Android debug build   | Pass                                   |
| Native Android release build | Pass                                   |
| Native iOS build             | Pass                                   |
| Expo integration             | Pass                                   |
| Accessibility                | No unresolved critical violations      |
| Component unit tests         | Pass                                   |
| Business logic coverage      | Target 90%+                            |
| Browser compatibility        | Chrome, Edge, Firefox, Safari          |
| Theme switching              | Pass                                   |
| RTL support                  | Pass                                   |
| npm package installation     | Pass in clean projects                 |
| Dependency security          | No unresolved critical vulnerabilities |
| Documentation build          | Pass                                   |

**Important:** iOS native compilation requires macOS and Xcode. Use macOS GitHub Actions runners or a Mac for validation.

## **15. npm publishing process**

Perform this only when all required release tests pass.

### **Verify npm authentication**

```
npm login
npm whoami
npm org ls lucarix
```

### **Validate packages before publishing**

```
npm pack --dry-run -w @lucarix/tokens
npm pack --dry-run -w @lucarix/hooks
npm pack --dry-run -w @lucarix/ui
npm pack --dry-run -w @lucarix/native
```

### **First public release**

Publish in dependency order, after verifying package versions and contents.

```
npm publish -w @lucarix/tokens --access public
npm publish -w @lucarix/hooks --access public
npm publish -w @lucarix/ui --access public
npm publish -w @lucarix/native --access public
```

npm requires public visibility to be specified for the initial publication of scoped public packages.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.npmjs.com\&sz=32)

npm Docs



### **Configure automated publishing**

On each published npm package, configure Trusted Publishing:

| Field          | Value          |
| -------------- | -------------- |
| Publisher      | GitHub Actions |
| Organization   | `lucarix-labs` |
| Repository     | `ui`           |
| Workflow       | `publish.yml`  |
| Environment    | `npm-release`  |
| Runner         | GitHub-hosted  |
| Authentication | OIDC           |

Use Changesets for subsequent releases.

```
npx changeset
npx changeset version
```

The release workflow should require owner approval and grant `id-token: write` only to the publishing job. No permanent npm publishing token is necessary.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.npmjs.com\&sz=32)

npm Docs



## **16. Developer installation experience**

Once published, developers should be able to install our packages easily.

**React and Next.js:**

```
npm install @lucarix/ui
```

**React Native CLI and Expo:**

```
npm install @lucarix/native
```

**Shared design tokens:**

```
npm install @lucarix/tokens
```

The web and native packages install their shared tokens and hooks automatically.

## **17. Monetization strategy**

| Revenue source             | Strategy                  |
| -------------------------- | ------------------------- |
| Core components            | Free, MIT license         |
| Premium web templates      | $19–$99                   |
| Premium mobile templates   | $19–$79                   |
| SaaS starter kits          | $49–$149                  |
| GitHub Sponsors            | Voluntary sponsorship     |
| Buy Me a Coffee            | Donations                 |
| Enterprise support         | Paid                      |
| Custom development         | Paid                      |
| Documentation sponsorships | After meaningful adoption |

These are proposed prices, not validated revenue projections. npm downloads themselves do not generate income.

## **18. Marketing and growth**

Launch through GitHub, npm, Product Hunt, Hacker News, Reddit developer communities, Dev.to, LinkedIn, Lucarix Software YouTube and Instagram.

Build SEO-focused documentation targeting searches such as React UI library, Next.js UI components, React Native UI library, open-source Android components and Tailwind-free React components.

Use existing Lucarix products as real-world integration tests and showcase applications before recommending the library to external developers.

## **19. Estimated infrastructure cost**

| Service                                           | Additional cost                             |
| ------------------------------------------------- | ------------------------------------------- |
| GitHub public repository                          | $0                                          |
| npm public organization                           | $0                                          |
| npm package distribution                          | $0                                          |
| GitHub standard hosted CI for public repositories | Generally $0                                |
| Documentation hosting                             | Existing Cloudflare plan, subject to limits |
| Domain                                            | Existing lucarix.com                        |
| Database                                          | Not required                                |
| AI API                                            | Not required                                |
| **Target additional recurring cost**              | **$0/month**                                |

## **20. Current project status**

## **Lucarix UI launch checklist**

4/15

GitHub organization created

npm organization created

Personal 2FA enabled

Organization 2FA enforcement enabled

GitHub repository and local setup verified

Monorepo configuration

Design tokens

Web UI library

Native UI library

Documentation website

Automated testing

npm initial release

Cloudflare deployment

Trusted Publishing configuration

Public launch

**Next action:** Complete the scaffolding commands, replace `AGENTS.md`, open the project in Codex and submit the development prompt from section 13.

The architecture, component roadmap and release scope are proposed decisions. The setup commands have been checked against relevant documentation but have not been executed on your machine. No packages have been published yet.
