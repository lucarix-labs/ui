import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import axe from "axe-core";
import { chromium, firefox, webkit } from "playwright-core";

const browserProfiles = {
  chromium: { engine: chromium },
  chrome: { engine: chromium, channel: "chrome" },
  edge: { engine: chromium, channel: "msedge" },
  firefox: { engine: firefox },
  webkit: { engine: webkit },
};
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};
const repo = fileURLToPath(new URL("..", import.meta.url));
const docsRoot = join(repo, "apps/docs/out");
const demoRoot = join(repo, "apps/web-demo/dist");

async function serve(root) {
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      let file = resolve(root, `.${pathname}`);
      const location = relative(root, file);
      if (location === ".." || location.startsWith(`..${sep}`)) {
        response.writeHead(403).end();
        return;
      }
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      const body = await readFile(file);
      response
        .writeHead(200, {
          "Content-Type":
            contentTypes[extname(file)] ?? "application/octet-stream",
        })
        .end(body);
    } catch {
      response.writeHead(404).end();
    }
  });

  await new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(0, "127.0.0.1", done);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () =>
      new Promise((done) => {
        server.close(done);
        server.closeAllConnections();
      }),
  };
}

async function checkAccessibility(page, label) {
  await page.addScriptTag({ content: axe.source });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run();
    return result.violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ html, failureSummary }) => ({
        html,
        failureSummary,
      })),
    }));
  });
  assert.deepEqual(violations, [], label);
}

async function checkExtendedPlayground(page) {
  const extended = page.getByRole("region", { name: "Extended components" });
  const reports = extended.getByRole("table", { name: "Scheduled reports" });
  const search = extended.getByRole("searchbox", { name: "Search reports" });
  await page.setViewportSize({ width: 1100, height: 850 });
  await page.getByRole("link", { name: "Try the extended components" }).click();
  await extended.getByRole("heading", { name: "Delivery reports" }).waitFor();
  const reportsHeading = extended.getByRole("heading", {
    name: "Delivery reports",
  });
  const scheduleHeading = extended.getByRole("heading", {
    name: "Delivery schedule",
  });
  assert.ok(
    (await scheduleHeading.boundingBox()).x >
      (await reportsHeading.boundingBox()).x,
  );
  assert.equal(await reports.locator("tbody tr").count(), 3);
  const reportPages = extended.getByRole("navigation", {
    name: "Report pages",
  });
  await reportPages.getByRole("button", { name: "Page 2" }).click();
  await reports.getByRole("rowheader", { name: "Archive summary" }).waitFor();

  const pageSize = extended.getByRole("slider", { name: "Reports per page" });
  await pageSize.press("ArrowRight");
  await extended.getByText("4 reports per page", { exact: true }).waitFor();
  assert.equal(await reports.locator("tbody tr").count(), 4);
  await search.fill("changes");
  assert.equal(await reports.locator("tbody tr").count(), 2);
  await extended.getByRole("button", { name: "Clear search" }).click();
  assert.equal(
    await search.evaluate((field) => document.activeElement === field),
    true,
  );

  await extended.getByRole("button", { name: "Report actions" }).press("Enter");
  const actions = page.getByRole("menu", { name: "Report actions" });
  await actions
    .getByRole("menuitem", { name: "Show weekly reports" })
    .waitFor();
  await page.waitForFunction(
    () => document.activeElement?.getAttribute("role") === "menuitem",
  );
  await page.keyboard.press("Enter");
  assert.equal(await search.inputValue(), "Weekly");
  assert.equal(await reports.locator("tbody tr").count(), 3);
  await extended.getByRole("button", { name: "Clear search" }).click();

  const stepper = extended.getByRole("list", { name: "Delivery setup steps" });
  await stepper.getByRole("button", { name: "Schedule" }).click();
  assert.equal(
    await stepper.locator('[aria-current="step"]').textContent(),
    "2Schedule",
  );
  const navigation = extended.getByRole("navigation", {
    name: "Delivery tools",
  });
  await navigation
    .getByRole("button", { name: "Delivery setup" })
    .press("Enter");
  await navigation.getByRole("link", { name: "Attachment tools" }).click();
  assert.match(page.url(), /#extended-attachments$/);

  const help = extended.getByRole("button", { name: "Date help" });
  await help.scrollIntoViewIfNeeded();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await help.evaluate((button) => button.focus({ preventScroll: true }));
  await page.getByRole("tooltip").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("tooltip").waitFor({ state: "hidden" });
  await extended.getByRole("button", { name: "Schedule details" }).click();
  const details = page.getByRole("dialog", { name: "Schedule details" });
  await details
    .getByText("The next delivery is scheduled for 2026-11-28.")
    .waitFor();
  await details.getByRole("button", { name: "Close details" }).click();
  await details.waitFor({ state: "hidden" });

  await extended.getByRole("button", { name: /Delivery date/ }).click();
  const picker = page.getByRole("dialog", { name: "Delivery date" });
  const selectedDate = picker.getByRole("button", {
    name: "Saturday, November 28, 2026",
  });
  await selectedDate.waitFor();
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("data-calendar-day") ===
      "2026-11-28",
  );
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("data-calendar-day") ===
      "2026-11-29",
  );
  await page.keyboard.press("Enter");
  await picker.waitFor({ state: "hidden" });
  await extended
    .getByRole("button", { name: "Delivery date: Nov 29, 2026" })
    .waitFor();
  assert.equal(
    await extended
      .locator('[aria-selected="true"] [data-calendar-day="2026-11-29"]')
      .count(),
    1,
  );

  const fileInput = extended.getByLabel("Attach text files");
  await fileInput.setInputFiles([
    {
      name: "report.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("report,date"),
    },
    {
      name: "unsupported.png",
      mimeType: "image/png",
      buffer: Buffer.from("fixture"),
    },
  ]);
  await extended.getByText("Attached: report.csv", { exact: true }).waitFor();
  await extended
    .getByText("Unsupported files: unsupported.png", { exact: true })
    .waitFor();
  assert.equal(await fileInput.evaluate((input) => input.files.length), 1);
  await fileInput.evaluate((input) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(
      new File(["Report"], "dropped.txt", { type: "text/plain" }),
    );
    input.dispatchEvent(
      new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }),
    );
  });
  await extended.getByText("Attached: dropped.txt", { exact: true }).waitFor();

  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByLabel("Color mode").selectOption("dark");
  await page.getByRole("switch", { name: "Right-to-left layout" }).click();
  assert.ok(
    (await scheduleHeading.boundingBox()).y >
      (await reportsHeading.boundingBox()).y,
  );
  await extended
    .locator('[data-calendar-day="2026-11-29"]')
    .press("ArrowRight");
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("data-calendar-day") ===
      "2026-11-28",
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  const drawerTrigger = extended.getByRole("button", {
    name: "Delivery summary",
  });
  await drawerTrigger.click();
  const drawer = page.getByRole("dialog", { name: "Delivery summary" });
  await drawer.waitFor();
  assert.equal((await drawer.boundingBox()).x, 0);
  await page.waitForFunction(() =>
    Boolean(
      document.activeElement?.closest('[data-edge="end"][role="dialog"]'),
    ),
  );
  await drawer.getByRole("button", { name: "Close summary" }).press("Escape");
  await drawer.waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => document.activeElement?.textContent?.trim() === "Delivery summary",
  );
  const sheetTrigger = extended.getByRole("button", {
    name: "Review attachments",
  });
  await sheetTrigger.click();
  const sheet = page.getByRole("dialog", { name: "Review attachments" });
  await sheet
    .getByRole("listitem")
    .filter({ hasText: "dropped.txt" })
    .waitFor();
  const sheetBottom = await sheet.evaluate(
    (element) => element.getBoundingClientRect().bottom,
  );
  assert.ok(Math.abs(sheetBottom - page.viewportSize().height) <= 1);
  await sheet.getByRole("button", { name: "Done reviewing" }).click();
  await sheet.waitFor({ state: "hidden" });
}

async function checkAdvancedPlayground(page) {
  await page.setViewportSize({ width: 1100, height: 850 });
  await page.getByLabel("Color mode").selectOption("light");
  await page.getByRole("switch", { name: "Right-to-left layout" }).uncheck();
  await page.getByRole("link", { name: "Try the advanced components" }).click();
  const section = page.getByRole("region", { name: "Advanced web components" });
  const tab = (name) => section.getByRole("tab", { name }).click();
  const grid = section.getByRole("table", { name: "Workspace reports" });
  const search = section.getByRole("searchbox", {
    name: "Filter workspace reports",
  });
  assert.equal(await grid.locator("tbody tr").count(), 3);
  await grid.getByRole("button", { name: "Records" }).click();
  assert.equal(
    await grid
      .getByRole("columnheader", { name: "Records" })
      .getAttribute("aria-sort"),
    "ascending",
  );
  assert.match(
    await grid.locator("tbody tr").first().innerText(),
    /Support digest/,
  );
  await grid.getByRole("checkbox", { name: "Select Support digest" }).check();
  await section.getByText("1 report selected", { exact: true }).waitFor();
  await search.fill("Avery");
  assert.equal(await grid.locator("tbody tr").count(), 2);
  await search.clear();
  await section
    .getByRole("navigation", { name: "Workspace reports pages" })
    .getByRole("button", { name: "Next" })
    .click();
  await grid.getByText("Billing export", { exact: true }).waitFor();

  const openPalette = section.getByRole("button", {
    name: "Open command palette",
  });
  const palette = page.getByRole("dialog", { name: "Commands" });
  const query = palette.getByRole("combobox", { name: "Search commands" });
  await openPalette.click();
  await query.fill("csv");
  await page.keyboard.press("Enter");
  await palette.waitFor({ state: "hidden" });
  await section.getByText("Workspace report queued.").waitFor();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Open command palette",
  );
  await search.focus();
  await page.keyboard.press("Control+k");
  await query.waitFor();
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("aria-label") === "Search commands",
  );
  await query.press("Escape");
  await palette.waitFor({ state: "hidden" });
  await page.waitForFunction(
    () =>
      document.activeElement?.getAttribute("aria-label") ===
      "Filter workspace reports",
  );

  const log = section.getByRole("region", { name: "Import history" });
  assert.ok((await log.getByRole("listitem").count()) < 12);
  await log.evaluate((element) => {
    element.scrollTop = 44 * 2499;
  });
  await log
    .getByText("Event 2500 · Import processed", { exact: true })
    .waitFor();
  assert.ok((await log.getByRole("listitem").count()) < 12);

  await tab("Workflow");
  const target = section.getByRole("region", { name: "In review" });
  const move = section.getByRole("combobox", {
    name: "Move Review access requests",
  });
  await move.focus();
  await move.selectOption("review");
  const moved = target.getByRole("combobox", {
    name: "Move Review access requests",
  });
  await moved.waitFor();
  assert.equal(
    await moved.evaluate((element) => element === document.activeElement),
    true,
  );
  const branch = section.getByRole("treeitem", {
    name: "Reports",
    exact: true,
  });
  await branch.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  const child = section.getByRole("treeitem", {
    name: "Daily exports",
    exact: true,
  });
  assert.equal(await child.getAttribute("aria-selected"), "true");
  await section
    .getByRole("status")
    .filter({ hasText: "Daily exports" })
    .waitFor();
  const divider = section.getByRole("separator", {
    name: "Resize folders pane",
  });
  await divider.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await divider.getAttribute("aria-valuenow"), "50");
  await divider.scrollIntoViewIfNeeded();
  const box = await divider.boundingBox();
  assert.ok(box);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 4 });
  await page.mouse.up();
  assert.ok(Number(await divider.getAttribute("aria-valuenow")) > 50);
  const panel = section.getByRole("separator", {
    name: "Resize export summary",
  });
  await panel.focus();
  await page.keyboard.press("Home");
  assert.equal(await panel.getAttribute("aria-valuetext"), "140px");

  // WebKit on Windows can suppress the next pointerdown after dragTo.
  // Check pointer resizing before the native card drag.
  const done = section.getByRole("region", { name: "Done", exact: true });
  await target
    .getByText("Review access requests", { exact: true })
    .dragTo(done.getByRole("heading", { name: "Done" }));
  await done.getByText("Review access requests", { exact: true }).waitFor();

  await tab("Media");
  assert.equal(
    await section.getByRole("button", { name: "Previous slide" }).isDisabled(),
    true,
  );
  await section.getByRole("button", { name: "Next slide" }).click();
  await section
    .getByRole("heading", { name: "Clementine", exact: true })
    .waitFor();
  const thumbnail = section.getByRole("button", {
    name: "The Moon as seen by Clementine",
  });
  await thumbnail.click();
  const gallery = page.getByRole("dialog", { name: "Spaceflight photographs" });
  await assertPhotoLoaded(page, "Near side of the Moon");
  await gallery.getByRole("button", { name: "Next image" }).click();
  await assertPhotoLoaded(page, "Global color view of Mars");
  await gallery.getByRole("button", { name: "Close gallery" }).press("Escape");
  await gallery.waitFor({ state: "hidden" });
  await page.waitForFunction(
    () =>
      document.activeElement?.textContent === "The Moon as seen by Clementine",
  );

  await tab("Billing");
  await section.getByRole("button", { name: "Manage subscription" }).click();
  await section
    .getByText("Choose a plan below to update this workspace.")
    .waitFor();
  await section.getByRole("button", { name: "Choose Team" }).click();
  await section.getByRole("heading", { name: "Team subscription" }).waitFor();
  await section.getByText("Switched to Team", { exact: true }).waitFor();
  const comparison = section.getByRole("table", { name: "Plan comparison" });
  assert.equal(
    await comparison
      .getByRole("cell", { name: "Included", exact: true })
      .count(),
    1,
  );
  const notificationButton = (count) =>
    section.getByRole("button", {
      name: `Notifications, ${count} unread`,
      exact: true,
    });
  await notificationButton(2).click();
  const notifications = page.getByRole("dialog", { name: "Notifications" });
  await notifications
    .getByRole("button", { name: "Mark read: Weekly report ready" })
    .click();
  await notificationButton(1).waitFor();
  await notifications.getByRole("button", { name: "Mark all read" }).click();
  await notificationButton(0).waitFor();
  await notifications
    .getByRole("heading", { name: "Notifications" })
    .press("Escape");
  await notifications.waitFor({ state: "hidden" });

  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("switch", { name: "Right-to-left layout" }).check();
  await tab("Workflow");
  await branch.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  assert.equal(await child.getAttribute("aria-selected"), "true");
  await divider.focus();
  const position = Number(await divider.getAttribute("aria-valuenow"));
  await page.keyboard.press("ArrowLeft");
  assert.equal(
    Number(await divider.getAttribute("aria-valuenow")),
    position + 5,
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}

async function assertPhotoLoaded(page, alt) {
  await page.waitForFunction(
    (label) =>
      [...document.images].some(
        (image) =>
          image.alt === label && image.complete && image.naturalWidth > 0,
      ),
    alt,
  );
}

async function checkChartsPlayground(page) {
  await page.getByRole("link", { name: "Try the charts" }).click();
  const charts = page.getByRole("region", { name: "Chart playground" });
  const line = charts.getByRole("img", { name: "Report volume line chart" });
  const bars = charts.getByRole("img", { name: "Period comparison bar chart" });

  for (const [label, tag] of [
    ["Report volume line chart", "path"],
    ["Report activity area chart", "path"],
    ["Period comparison bar chart", "rect"],
    ["Report sources pie chart", "path"],
    ["Reports by source donut chart", "path"],
    ["Report trend sparkline", "path"],
  ]) {
    assert.ok(
      await charts.getByRole("img", { name: label }).locator(tag).count(),
    );
  }
  assert.equal(await bars.locator("rect").count(), 14);
  const seriesPaths = line.locator("path[stroke]");
  assert.equal(await seriesPaths.count(), 2);
  assert.notEqual(
    await seriesPaths.first().getAttribute("stroke"),
    await seriesPaths.last().getAttribute("stroke"),
  );
  const xPosition = (label) =>
    line.locator("text", { hasText: label }).getAttribute("x");
  assert.ok(Number(await xPosition("Mon")) > Number(await xPosition("Sun")));
  await page.getByRole("switch", { name: "Right-to-left layout" }).uncheck();
  assert.ok(Number(await xPosition("Mon")) < Number(await xPosition("Sun")));
  const seriesStroke = seriesPaths.first();
  const lightStroke = await seriesStroke.getAttribute("stroke");
  await page.getByLabel("Color mode").selectOption("dark");
  assert.notEqual(await seriesStroke.getAttribute("stroke"), lightStroke);

  await charts.getByRole("button", { name: "4 weeks" }).press("Enter");
  await charts
    .getByRole("status")
    .filter({ hasText: "4 weekly periods" })
    .waitFor();
  assert.equal(await bars.locator("rect").count(), 8);
  await charts.getByRole("switch", { name: "Show exports" }).uncheck();
  assert.equal(await bars.locator("rect").count(), 4);
  await charts.getByText("View chart data", { exact: true }).click();
  const values = charts.getByRole("table", { name: "Report activity data" });
  assert.equal(await values.locator("tbody tr").count(), 4);
  assert.equal(
    await values.getByRole("columnheader", { name: "Exports" }).count(),
    0,
  );
  await values.getByRole("cell", { name: "104" }).waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}

async function checkFormsPlayground(page) {
  await page.getByRole("link", { name: "Try the forms" }).click();
  const form = page.getByRole("region", { name: "Forms playground" });
  const email = form.getByRole("textbox", { name: "Delivery email" });
  const confirmation = form.getByRole("textbox", { name: "Confirm email" });
  const weekly = form.getByRole("switch", { name: "Send a weekly summary" });
  const save = form.getByRole("button", { name: "Save report form" });
  const add = form.getByRole("button", { name: "Add recipient" });
  const first = form.getByRole("textbox", { name: "Recipient 1 email" });
  const second = form.getByRole("textbox", { name: "Recipient 2 email" });

  await save.click();
  const required = form.getByText("Enter a valid delivery email.", {
    exact: true,
  });
  await required.waitFor();
  await form
    .getByText("Confirm the delivery email.", { exact: true })
    .waitFor();
  assert.equal(await email.getAttribute("aria-invalid"), "true");
  assert.equal(
    await email.getAttribute("aria-describedby"),
    await required.getAttribute("id"),
  );
  assert.equal(
    await email.evaluate((input) => document.activeElement === input),
    true,
  );

  await email.fill("blocked@example.test");
  await confirmation.fill("other@example.test");
  await confirmation.press("Tab");
  await form
    .getByText("The email addresses must match.", { exact: true })
    .waitFor();
  await confirmation.fill("blocked@example.test");
  await weekly.check();
  await add.click();
  await add.click();
  await save.click();
  await form
    .getByText("Enter an email for each additional recipient.", { exact: true })
    .waitFor();
  assert.equal(
    await first.evaluate((input) => document.activeElement === input),
    true,
  );
  await first.fill("team@example.test");
  await second.fill("other@example.test");
  await form.getByRole("button", { name: "Remove recipient 2" }).click();
  assert.equal(await first.inputValue(), "team@example.test");
  await second.waitFor({ state: "detached" });

  await save.click();
  await form
    .getByText("This address cannot receive reports.", { exact: true })
    .waitFor();
  assert.equal(
    await email.evaluate((input) => document.activeElement === input),
    true,
  );
  await email.fill("reports@example.test");
  await confirmation.fill("reports@example.test");
  await save.click();
  await form
    .getByText("Saved with 1 additional recipient.", { exact: true })
    .waitFor();

  await form.getByRole("button", { name: "Reset form" }).click();
  await form.getByText("No changes yet", { exact: true }).waitFor();
  assert.equal(await email.inputValue(), "");
  assert.equal(await confirmation.inputValue(), "");
  assert.equal(await weekly.isChecked(), false);
  assert.equal(await email.getAttribute("aria-invalid"), null);
  await first.waitFor({ state: "detached" });
}

async function checkHomePreview(page) {
  const preview = page.getByRole("region", { name: "Report settings" });
  const theme = page.locator("[data-lucarix-theme]").filter({ has: preview });
  const dark = preview.getByRole("switch", { name: "Dark mode" });
  const summary = preview.getByRole("switch", { name: "Include a summary" });
  const recipient = preview.getByRole("textbox", { name: "Report recipient" });
  const frequency = preview.getByRole("combobox", {
    name: "Delivery frequency",
  });
  const save = preview.getByRole("button", { name: "Save preview" });

  assert.equal(await theme.getAttribute("data-lucarix-theme"), "light");
  await recipient.fill("invalid-address");
  await save.click();
  assert.equal(
    await recipient.evaluate((input) => input.validity.typeMismatch),
    true,
  );
  assert.equal(
    await preview.getByRole("status").textContent(),
    "Changes apply to this preview.",
  );
  await recipient.fill("team@example.test");
  await frequency.selectOption("monthly");
  await summary.uncheck();
  await dark.press("Space");
  assert.equal(await theme.getAttribute("data-lucarix-theme"), "dark");
  assert.equal(await recipient.inputValue(), "team@example.test");
  assert.equal(await frequency.inputValue(), "monthly");
  assert.equal(await summary.isChecked(), false);
  await save.click();
  await preview.getByText("Preview saved.", { exact: true }).waitFor();
  await dark.press("Space");
  assert.equal(await theme.getAttribute("data-lucarix-theme"), "light");
  await preview.getByText("Preview saved.", { exact: true }).waitFor();
}

async function checkMobileHome(page, docs) {
  await page.goto(docs, { waitUntil: "networkidle" });
  const menu = page.locator(".mobile-navigation");
  const trigger = menu.locator("summary");
  const mobileLinks = menu.getByRole("link");
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth > innerWidth);

  assert.equal(await page.locator(".desktop-navigation").isVisible(), false);
  assert.equal(await overflow(), false);
  await trigger.press("Enter");
  assert.equal(await mobileLinks.count(), 4);
  await page.keyboard.press("Tab");
  const start = menu.getByRole("link", { name: "Get started" });
  assert.equal(
    await start.evaluate((link) => document.activeElement === link),
    true,
  );
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("open"), null);
  assert.equal(
    await trigger.evaluate((element) => document.activeElement === element),
    true,
  );

  await trigger.tap();
  await menu.getByRole("link", { name: "Components" }).tap();
  await page.waitForURL("**/#components");
  assert.equal(await menu.getAttribute("open"), null);
  await trigger.tap();
  await menu.getByRole("link", { name: "Examples" }).tap();
  await page.getByRole("heading", { name: "Examples and templates" }).waitFor();
  assert.equal(await menu.getAttribute("open"), null);
  await trigger.tap();
  await start.tap();
  await page.waitForURL("**/#start");
  assert.equal(await menu.getAttribute("open"), null);

  const preview = page.getByRole("region", { name: "Report settings" });
  const dark = preview.getByRole("switch", { name: "Dark mode" });
  await dark.tap();
  assert.equal(await dark.isChecked(), true);
  await dark.tap();
  assert.equal(await dark.isChecked(), false);

  await page.setViewportSize({ width: 320, height: 700 });
  await trigger.tap();
  assert.equal(await overflow(), false);
  await trigger.tap();
  await page.setViewportSize({ width: 768, height: 900 });
  assert.equal(await page.locator(".desktop-navigation").isVisible(), true);
  assert.equal(await overflow(), false);
}

async function checkBrowser(profile, docs, demo) {
  const browser = await profile.engine.launch({ channel: profile.channel });
  try {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 850 },
      colorScheme: "light",
    });
    const errors = [];
    const origins = [docs, demo];
    const recordError = (error) => errors.push(String(error));
    const restrictRequests = (route) => {
      const origin = new URL(route.request().url()).origin;
      return origins.includes(origin) ? route.continue() : route.abort();
    };
    page.on("pageerror", recordError);
    await page.route("**/*", restrictRequests);
    await page.goto(docs, { waitUntil: "networkidle" });
    await page
      .getByRole("heading", { name: "Build with Lucarix UI" })
      .waitFor();
    assert.equal(await page.locator(".desktop-navigation").isVisible(), true);
    await checkHomePreview(page);

    await page
      .getByRole("searchbox", { name: "Search components" })
      .fill("accordion");
    await page.getByRole("link", { name: "Accordion Interactions" }).click();
    await page
      .getByRole("heading", { name: "Accordion", exact: true })
      .waitFor();
    await page.getByRole("link", { name: "Open the playground" }).click();
    await page
      .getByRole("heading", { name: "Foundation playground" })
      .waitFor();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByLabel("Color mode").selectOption("dark");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => {
      const scope = document.querySelector(".lucarix-playground");
      return (
        scope?.style.getPropertyValue("--lucarix-duration-normal") === "0ms"
      );
    });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForFunction(() => {
      const scope = document.querySelector(".lucarix-playground");
      const duration = scope?.style.getPropertyValue(
        "--lucarix-duration-normal",
      );
      return Boolean(duration && duration !== "0ms");
    });
    const directionIcon = page.getByRole("img", { name: "Forward direction" });
    await page.getByRole("img", { name: "Report volume line chart" }).waitFor();
    await directionIcon.waitFor();
    assert.equal(
      await directionIcon.locator("path").getAttribute("transform"),
      null,
    );
    await page.getByRole("switch", { name: "Right-to-left layout" }).click();
    await page.locator('[data-lucarix-theme="dark"][dir="rtl"]').waitFor();
    assert.equal(
      await directionIcon.locator("path").getAttribute("transform"),
      "translate(24 0) scale(-1 1)",
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download theme" }).click();
    const profilePath = await (await download).path();
    const theme = JSON.parse(await readFile(profilePath, "utf8"));
    assert.equal(theme.mode, "dark");
    assert.equal(theme.direction, "rtl");

    await page.goto(`${docs}/components/image-gallery/`, {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("heading", { name: "ImageGallery", exact: true })
      .waitFor();
    await page.getByRole("link", { name: "Open the playground" }).click();
    const examples = page.getByRole("region", {
      name: "Advanced web components",
    });
    await examples.getByRole("tab", { name: "Media" }).click();
    await examples
      .getByRole("button", { name: "The Moon as seen by Clementine" })
      .click();
    await assertPhotoLoaded(page, "Near side of the Moon");
    await page.goto(demo, { waitUntil: "networkidle" });
    await page
      .getByRole("heading", { name: "Foundation playground" })
      .waitFor();
    const notes = page.getByRole("textbox", { name: "Delivery notes" });
    await notes.fill("Preview only");
    await page
      .getByText("Draft preview: Preview only", { exact: true })
      .waitFor();
    const clearNotes = page.getByRole("button", {
      name: "Clear preview notes",
    });
    assert.equal(
      await clearNotes.locator('svg[aria-hidden="true"] path').count(),
      1,
    );
    await clearNotes.click();
    assert.equal(await notes.inputValue(), "");
    await page
      .getByText("Draft preview: no note entered.", { exact: true })
      .waitFor();
    await page.getByRole("button", { name: "Review settings" }).click();
    const dialog = page.getByRole("dialog", {
      name: "Review delivery settings",
    });
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "Save preferences" }).click();
    await page.getByText("Preferences saved", { exact: true }).waitFor();
    await checkExtendedPlayground(page);
    await checkAdvancedPlayground(page);
    await checkChartsPlayground(page);
    await checkFormsPlayground(page);
    await page.close();

    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    mobile.on("pageerror", recordError);
    await mobile.route("**/*", restrictRequests);
    await checkMobileHome(mobile, docs);
    await mobile.close();

    // Firefox 159 can crash when axe and named Playwright locators read ARIA in
    // different script worlds on the same document. Audit freshly loaded pages.
    // https://github.com/microsoft/playwright/issues/44135
    const audit = await browser.newPage({
      viewport: { width: 360, height: 800 },
      colorScheme: "light",
    });
    audit.on("pageerror", recordError);
    await audit.route("**/*", restrictRequests);
    await audit.goto(docs, { waitUntil: "networkidle" });
    await checkAccessibility(audit, "Documentation home");
    await audit
      .locator('[aria-labelledby="report-preview-title"] input[role="switch"]')
      .first()
      .check();
    await audit.locator(".mobile-navigation summary").click();
    await checkAccessibility(
      audit,
      "Documentation home with dark preview and mobile navigation open",
    );

    for (const [url, label] of [
      [`${docs}/playground/`, "Documentation playground in dark RTL mode"],
      [demo, "React playground and charts in dark RTL mode"],
    ]) {
      await audit.goto(url, { waitUntil: "networkidle" });
      await audit.locator("#lui-mode").selectOption("dark");
      await audit
        .locator(".lucarix-playground label")
        .filter({ hasText: "Right-to-left layout" })
        .locator('input[role="switch"]')
        .check();
      await audit.locator('[data-lucarix-theme="dark"][dir="rtl"]').waitFor();
      await checkAccessibility(audit, label);
    }
    for (const example of ["workflow", "media", "billing"]) {
      await audit.goto(demo, { waitUntil: "networkidle" });
      await audit
        .locator(`#advanced-components button[id$="-trigger-${example}"]`)
        .click();
      await checkAccessibility(audit, `Advanced ${example} example at 360px`);
    }
    await audit.goto(`${docs}/playground/#forms`, { waitUntil: "networkidle" });
    await audit.locator('#forms button[type="submit"]').click();
    await audit.locator('#forms input[aria-invalid="true"]').first().waitFor();
    await checkAccessibility(audit, "Forms validation errors at 360px");
    await audit.close();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

const targets =
  process.argv.length > 2
    ? process.argv.slice(2)
    : ["chromium", "firefox", "webkit"];
const servers = [];
try {
  const routes = await readdir(join(docsRoot, "components"), {
    withFileTypes: true,
  });
  assert.equal(routes.filter((entry) => entry.isDirectory()).length, 56);
  const docs = await serve(docsRoot);
  servers.push(docs);
  const demo = await serve(demoRoot);
  servers.push(demo);

  for (const asset of [
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/examples/",
  ]) {
    const response = await fetch(docs.url + asset);
    assert.equal(response.status, 200, asset);
    await response.body.cancel();
  }
  for (const target of targets) {
    assert.ok(
      Object.hasOwn(browserProfiles, target),
      `Unknown browser ${target}`,
    );
    await checkBrowser(browserProfiles[target], docs.url, demo.url);
    console.log(
      `${target} passed documentation, accessibility, theme export and React interaction checks`,
    );
  }
} finally {
  await Promise.all(servers.map((server) => server.close()));
}
