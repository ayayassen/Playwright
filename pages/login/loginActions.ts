import { Page } from "@playwright/test";

export class LoginActions {
  constructor(private readonly page: Page) {}

  private get emailInput() {
    return this.page.getByPlaceholder("Enter your email");
  }

  private get passwordInput() {
    return this.page.getByPlaceholder("Enter your password");
  }

  private get loginButton() {
    return this.page.getByRole("button", { name: /log.?in/i });
  }

  private get rememberMeCheckbox() {
    return this.page.getByRole("checkbox", { name: /remember me/i });
  }

  private get forgotPasswordLink() {
    return this.page.getByRole("link", { name: "Forgot password?" });
  }

  private get eyeIcon() {
    return this.page.getByRole("button", { name: "Show password" });
  }

  async goto() {
    await this.page.goto("/");
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  async login(email: string, password: string) {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickLogin();
  }

  async checkRememberMe() {
    await this.rememberMeCheckbox.check();
  }

  async uncheckRememberMe() {
    await this.rememberMeCheckbox.uncheck();
  }

  async clickForgotPassword() {
    await this.forgotPasswordLink.click();
  }

  async clickEyeIcon() {
    await this.eyeIcon.click();
  }

  async logout() {
    await this.page.locator('[data-test-id="userProfileIcon"]').click();
    await this.page.getByText("Log out").click();
    await this.page.waitForLoadState("load");
  }
}
