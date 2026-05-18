import { test, expect } from "@playwright/test";

test("login page test", async ({ page }) => {
  await page.goto("https://www.saucedemo.com/");

  await expect(page).toHaveTitle(/Swag Labs/);

  await page.locator('[data-test="username"]').fill("standard_user");

  await page.locator('[data-test="password"]').fill("secret_sauce");

  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/inventory/);
});
