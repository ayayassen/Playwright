import { Page, expect } from "@playwright/test";
import {
  DASHBOARD_URL_FRAGMENT,
  ERROR_MESSAGE,
  FORGOT_PASSWORD_PROMPT,
} from "../../test-data/loginData";

export class LoginAssertions {
  constructor(private readonly page: Page) {}

  private get emailInput() {
    return this.page.getByPlaceholder("Enter your email");
  }

  private get passwordInput() {
    return this.page.getByPlaceholder("Enter your password");
  }

  async assertOnDashboard() {
    await this.page.waitForURL(DASHBOARD_URL_FRAGMENT);
    await expect(this.page).toHaveURL(DASHBOARD_URL_FRAGMENT);
  }

  private get errorBanner() {
    return this.page.locator(".wrap_sms_notifi");
  }

  private get emailField() {
    return this.page.locator("#user");
  }

  private get passwordField() {
    return this.page.locator('input[type="password"]');
  }

  async assertLoginError() {
    await expect(this.errorBanner).toContainText(ERROR_MESSAGE, { timeout: 15000 });
  }

  async assertEmailFieldRequired() {
    const validationMessage = await this.emailField
      .evaluate((el: HTMLInputElement) => el.validationMessage);

    expect(validationMessage).toContain("Please fill out this field.");
  }

  async assertPasswordFieldRequired() {
    const validationMessage = await this.passwordField
      .evaluate((el: HTMLInputElement) => el.validationMessage);

    expect(validationMessage).toContain("Please fill out this field.");
  }

  async assertForgotPasswordPopup() {
    await expect(this.page.getByText(FORGOT_PASSWORD_PROMPT)).toBeVisible();
  }

  async assertPasswordMasked() {
    await expect(this.passwordInput).toHaveAttribute("type", "password");
  }

  async assertPasswordVisible() {
    await expect(this.passwordInput).toHaveAttribute("type", "text");
  }

  async assertEmailPrefilled(email: string) {
    await expect(this.emailInput).toHaveValue(email);
  }

  async assertEmailEmpty() {
    await expect(this.emailInput).toHaveValue("");
  }

  async assertPasswordEmpty() {
    await expect(this.passwordInput).toHaveValue("");
  }
}
