"use client";

import {
  Button,
  Heading,
  Input,
  Label,
  Select,
  Switch,
  Text,
  ThemeProvider,
} from "@lucarix/ui";
import { useState } from "react";
import styles from "./home.module.css";

export function ReportSettingsPreview() {
  const [dark, setDark] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <ThemeProvider mode={dark ? "dark" : "light"} preset="ocean">
      <div
        className={styles.preview}
        role="region"
        aria-labelledby="report-preview-title"
      >
        <div className={styles.previewHeader}>
          <Heading as="h2" id="report-preview-title" size="xl">
            Report settings
          </Heading>
          <Label className={styles.switchLabel}>
            <Switch
              checked={dark}
              onChange={(event) => setDark(event.currentTarget.checked)}
            />
            Dark mode
          </Label>
        </div>
        <form
          className={styles.previewForm}
          onChange={() => setSaved(false)}
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(true);
          }}
        >
          <div className={styles.previewField}>
            <Label htmlFor="preview-recipient">Report recipient</Label>
            <Input
              id="preview-recipient"
              type="email"
              defaultValue="reports@example.test"
              autoComplete="off"
              required
            />
          </div>
          <div className={styles.previewField}>
            <Label htmlFor="preview-frequency">Delivery frequency</Label>
            <Select id="preview-frequency" defaultValue="weekly">
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </Select>
          </div>
          <Label className={styles.switchLabel}>
            <Switch defaultChecked />
            Include a summary
          </Label>
          <div className={styles.previewFooter}>
            <Button type="submit">Save preview</Button>
            <Text size="sm" tone="muted" role="status">
              {saved ? "Preview saved." : "Changes apply to this preview."}
            </Text>
          </div>
        </form>
      </div>
    </ThemeProvider>
  );
}
