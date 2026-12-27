import { test, expect, type Page } from "@playwright/test";
async function properties(page: Page) {
  await page.locator(".s95-start").click();
  await page
    .getByRole("button", { name: "Display Properties", exact: true })
    .click();
  await expect(page.locator(".s95-sheet")).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".s95-start")).toBeVisible();
});
test("Start menu and shutdown confirm only local exit, Escape cancels", async ({
  page,
}) => {
  const start = page.locator(".s95-start");
  await start.click();
  const end = page.getByRole("button", { name: "Shut Down…" });
  await expect(end).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".s95-band svg")).toBeVisible();
  if (process.env.CAPTURE_PREVIEW)
    await page.screenshot({ path: "docs/start-menu.png" });
  await end.click();
  const box = page.getByRole("dialog", { name: "Shut Down SSH95" });
  await expect(box).toContainText("keep running");
  await expect(box.getByText("Cancel")).toBeFocused();
  if (process.env.SSH95_CAPTURE)
    await page.screenshot({ path: "test-results/quit.png" });
  await page.keyboard.press("Escape");
  await expect(box).toHaveCount(0);
  await start.click();
  await end.click();
  await box.getByRole("button", { name: "Shut Down", exact: true }).click();
  await expect(
    page.getByText("It’s now safe to close this tab."),
  ).toBeVisible();
  await page.getByText("Restart SSH95 demo").click();
  await expect(start).toBeVisible();
});
test("all four live previews animate and dismiss without closing sessions", async ({
  page,
}) => {
  await properties(page);
  const picker = page.getByLabel("Choose screen saver");
  const saver = page.getByRole("dialog", { name: "Screen saver" });
  for (const mode of ["3D Pipes", "Starfield", "Mystify", "Flying SSH95"]) {
    await picker.selectOption(mode);
    if (mode === "3D Pipes" && process.env.CAPTURE_PREVIEW) {
      // Let the pipes fill the monitor before capturing the README.
      await page.waitForTimeout(3500);
      await page.screenshot({ path: "docs/display-properties.png" });
    }
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const canvas = saver.locator("canvas");
    await expect(canvas).toHaveAttribute("aria-label", mode);
    const shot = async () =>
      canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
    const initial = await shot();
    await expect.poll(async () => (await shot()) !== initial).toBe(true);
    if (mode === "3D Pipes" && process.env.CAPTURE_PREVIEW) {
      await page.waitForTimeout(5500);
      await page.screenshot({ path: "docs/pipes.png" });
    }
    if (process.env.SSH95_CAPTURE)
      await page.screenshot({
        path: "test-results/" + mode.replaceAll(" ", "") + ".png",
      });
    if (mode === "Starfield") await canvas.click();
    else await page.keyboard.press("Escape");
    await expect(saver).toHaveCount(0);
    await expect(page.locator(".s95-tasks")).toContainText("alex@atlas");
  }
  await page.getByRole("button", { name: "Appearance" }).click();
  await expect(page.locator(".s95-look")).toBeVisible();
});
test("idle timer is opt-in, resets after activity and respects saved options", async ({
  page,
}) => {
  await page.clock.install();
  await properties(page);
  const enable = page.getByLabel("Start after");
  await expect(enable).not.toBeChecked();
  await enable.check();
  const minutes = page.getByLabel("Idle minutes");
  await minutes.fill("0");
  await expect(page.getByText("OK", { exact: true })).toBeDisabled();
  await minutes.fill("1");
  await page.getByLabel("Choose screen saver").selectOption("Mystify");
  await page.getByText("OK", { exact: true }).click();
  await page.reload();
  await expect(page.locator(".s95-start")).toBeVisible();
  const saver = page.getByRole("dialog", { name: "Screen saver" });
  await page.clock.fastForward(45000);
  await page.mouse.move(75, 101);
  await page.clock.fastForward(20000);
  await expect(saver).toHaveCount(0);
  await page.clock.fastForward(42000);
  await expect(saver.locator("canvas")).toHaveAttribute(
    "aria-label",
    "Mystify",
  );
  await page.keyboard.press("Space");
  await expect(saver).toHaveCount(0);
});
test("phone fits saver controls, touch preview and shutdown cancellation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await properties(page);
  const button = page.getByRole("button", { name: "Preview", exact: true });
  await expect(button).toBeInViewport({ ratio: 1 });
  await button.click();
  await page.getByRole("dialog", { name: "Screen saver" }).click();
  await page.getByText("Cancel", { exact: true }).click();
  await page.locator(".s95-start").click();
  await page.getByRole("button", { name: "Shut Down…" }).click();
  await page.getByText("Cancel", { exact: true }).click();
  await expect(page.locator(".s95-quit")).toHaveCount(0);
});
