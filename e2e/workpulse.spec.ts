import { expect, test } from "@playwright/test";

test.describe("WorkPulse Critical E2E Flows", () => {
  test("unauthenticated users are redirected to /login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText("Sign in to WorkPulse")).toBeVisible();
  });

  test("register page renders workspace creation form", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByText("Create your WorkPulse workspace")).toBeVisible();
    await expect(page.getByPlaceholder("Acme Corp")).toBeVisible();
  });
});
