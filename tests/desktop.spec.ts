import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".s95-items")).toContainText("compose.yml");
});
test("desktop and session switching", async ({ page }) => {
  const explorer = page.locator(".s95-explorer");
  await page.getByRole("button", { name: "Shell", exact: true }).click();
  await page.locator(".s95-session").getByLabel("Minimize").click();
  await expect(page.locator(".s95-session")).toBeHidden();
  await explorer.getByLabel("Maximize").click();
  await expect(explorer).toHaveClass(/s95-max/);
  await explorer.getByLabel("Restore").click();
  await page.locator(".s95-tasks").getByText("alex@atlas").click();
  await expect(page.locator(".s95-session")).toBeVisible();
  await page
    .locator(".s95-session")
    .getByLabel("Close", { exact: true })
    .click();
  await expect(page.locator(".s95-session")).toBeHidden();
  await explorer.getByLabel("Docker").click();
  await expect(page.locator(".s95-session")).toContainText("nginx");
  await page.getByText("Start", { exact: true }).click();
  await page.getByText("Display Properties", { exact: true }).click();
  await expect(page.locator(".s95-settings")).toBeVisible();
});
test("browse, change view, preview, and navigate history", async ({ page }) => {
  const area = page.locator(".s95-items");
  await page.locator(".s95-tasks").getByText("Explorer").click();
  await page.getByLabel("Hidden files").check();
  await expect(area).toContainText(".env.example");
  await page.getByLabel("List", { exact: true }).click();
  await area.getByText("media", { exact: true }).click();
  await expect(area).toContainText("photos");
  await page.getByLabel("Back", { exact: true }).click();
  await area.getByText("compose.yml").click();
  await expect(page.locator(".s95-text")).toContainText("nginx:alpine");
  await page.locator(".s95-preview").getByLabel("Close").click();
  await page.getByLabel("Forward", { exact: true }).click();
  await expect(area).toContainText("photos");
});
test("late responses do not replace a new host", async ({ page }) => {
  const address = page.locator("#ssh95-location");
  await address.fill("/slow");
  await address.press("Enter");
  await page.getByLabel("Server", { exact: true }).click();
  await page.locator(".s95-items").getByText("orion").click();
  await page.waitForTimeout(400);
  await expect(page.locator(".s95-items")).toHaveText("optvar");
});
test("drag and resize", async ({ page }) => {
  const win = page.locator(".s95-explorer");
  const rect = (await win.boundingBox())!;
  const { x, y } = rect;
  await page.mouse.move(x + 80, y + 12);
  await page.mouse.down();
  await page.mouse.move(x + 100, y + 42);
  await page.mouse.up();
  const after = (await win.boundingBox())!;
  expect(after.x).toBeCloseTo(x + 20, 0);
  expect(after.y).toBeCloseTo(y + 30, 0);
  const corner = win.locator(".s95-corner");
  await corner.hover({ position: { x: 10, y: 10 } });
  await page.mouse.down();
  await page.mouse.move(
    after.x + after.width - 60,
    after.y + after.height - 60,
  );
  await page.mouse.up();
  expect((await win.boundingBox())!.width).toBeLessThan(rect.width);
});
test("desktop fits underneath the native title bar", async ({ page }) => {
  await page.addStyleTag({
    content:
      ":root { --termix-titlebar-height: 39px } body { padding-top: 39px }",
  });
  await expect(page.locator(".s95-bar")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".s95-start")).toBeInViewport({ ratio: 1 });
});
test.describe("phone", () => {
  test.use({
    viewport: { width: 360, height: 700 },
    hasTouch: true,
    isMobile: true,
  });
  test("browse, preview, and switch apps by touch", async ({ page }) => {
    await page.locator(".s95-session").getByLabel("Minimize").tap();
    await page.locator(".s95-items").getByText("readme.txt").tap();
    await expect(page.locator(".s95-text")).toContainText("Welcome");
    await page.locator(".s95-preview").getByLabel("Close").tap();
    await page.locator(".s95-items").getByText("media", { exact: true }).tap();
    await expect(page.locator(".s95-items")).toContainText("photos");
    await expect(page.locator(".s95-bar")).toBeInViewport({ ratio: 1 });
    await page.locator(".s95-start").tap();
    await page.getByText("Display Properties", { exact: true }).tap();
    await expect(page.locator(".s95-settings")).toBeVisible();
  });
});
test("layout preview", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.mouse.move(0, 0);
  if (process.env.CAPTURE_PREVIEW)
    await page.screenshot({ path: "docs/layout-preview.png" });
});
test("the standalone demo runs from disk without network requests", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (req) => {
    if (req.url().startsWith("http")) calls.push(req.url());
  });
  await page.goto(pathToFileURL(resolve("SSH95-demo.html")).href);
  await page.locator(".s95-items").getByText("sites", { exact: true }).click();
  await page
    .locator(".s95-items")
    .getByText("index.html", { exact: true })
    .click();
  await expect(page.locator(".s95-text")).toHaveText("<h1>Hello, world!</h1>");
  expect(calls).toEqual([]);
});
