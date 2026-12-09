import type { Metadata } from "next";
import Link from "next/link";
import {
  Badge,
  Card,
  Heading,
  Progress,
  Stack,
  Text,
  ThemeProvider,
} from "@lucarix/ui";

export const metadata: Metadata = { title: "Examples and templates" };

export default function Page() {
  return (
    <article className="docs-width reference">
      <h1>Examples and templates</h1>
      <p>
        Use these layouts as starting points for common web and mobile screens.
      </p>
      <ThemeProvider mode="light" preset="ocean">
        <Stack gap="lg">
          <Card>
            <Stack gap="sm">
              <Heading as="h2" size="xl">
                Workspace dashboard
              </Heading>
              <Badge tone="info">Import in progress</Badge>
              <Text>
                Keep the main status above its progress indicator and label the
                process.
              </Text>
              <Progress label="Workspace import" value={75} />
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h2" size="xl">
                SaaS settings
              </Heading>
              <Text>
                Use labelled form fields, a settings tab and a separate history
                tab. Confirm a successful save with a toast.
              </Text>
              <Link href="/playground/">
                Open the editable delivery settings layout
              </Link>
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h2" size="xl">
                Report charts
              </Heading>
              <Text>
                Change the reporting period and compare the chart with its data
                table.
              </Text>
              <Link href="/playground/#charts">Open the chart playground</Link>
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h2" size="xl">
                Report delivery form
              </Heading>
              <Text>
                Confirm the delivery email, add recipients, and correct a
                field-level save error. Use blocked@example.test in both email
                fields to try the local save error.
              </Text>
              <Link href="/playground/#forms">Open the forms playground</Link>
            </Stack>
          </Card>
          <Card>
            <Stack gap="sm">
              <Heading as="h2" size="xl">
                Mobile delivery preferences
              </Heading>
              <Text>
                The native demo uses a scrollable screen, large touch targets
                and a native modal for selection.
              </Text>
              <pre>
                <code>npm run android -w @lucarix/native-demo</code>
              </pre>
            </Stack>
          </Card>
        </Stack>
      </ThemeProvider>
    </article>
  );
}
