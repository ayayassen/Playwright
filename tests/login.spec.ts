import { test } from "../fixtures";
import {
  VALID_USER,
  UNREGISTERED_EMAIL,
  INVALID_PASSWORD,
  INVALID_EMAIL,
  INVALID_EMAIL_FORMATS,
  EMAIL_WITH_SPACES,
  WRONG_CASE_PASSWORD,
  UPPERCASE_EMAIL,
  LONG_EMAIL,
  LONG_PASSWORD,
  SQL_INJECTION_EMAIL,
} from "../test-data/loginData";

test.describe("Login Flow", () => {
  // Login tests must NOT reuse the saved auth state — they need a fresh,
  // unauthenticated session to exercise the login form.
  test.use({ storageState: { cookies: [], origins: [] } });
  test.beforeEach(async ({ loginActions }) => {
    await loginActions.goto();
  });

  // TC-LG-001
  test(
    "TC-LG-001: Valid login redirects to dashboard",
    { tag: ["@smoke"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(VALID_USER.email, VALID_USER.password);
      await loginAssertions.assertOnDashboard();
    },
  );

  // TC-LG-002
  test(
    "TC-LG-002: Unregistered email shows generic error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(UNREGISTERED_EMAIL, VALID_USER.password);
      await loginAssertions.assertLoginError();
    },
  );

  // TC-LG-003
  test(
    "TC-LG-003: Valid email with incorrect password shows error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(VALID_USER.email, INVALID_PASSWORD);
      await loginAssertions.assertLoginError();
    },
  );

  // TC-LG-004
  test(
    "TC-LG-004: Invalid email and invalid password shows error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(INVALID_EMAIL, INVALID_PASSWORD);
      await loginAssertions.assertLoginError();
    },
  );

  // TC-LG-005
  test(
    "TC-LG-005: Empty email with valid password shows required-field error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.fillPassword(VALID_USER.password);
      await loginActions.clickLogin();
      await loginAssertions.assertEmailFieldRequired();
    },
  );

  // TC-LG-006
  test(
    "TC-LG-006: Valid email with empty password shows required-field error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.fillEmail(VALID_USER.email);
      await loginActions.clickLogin();
      await loginAssertions.assertPasswordFieldRequired();
    },
  );

  // TC-LG-007
  test(
    "TC-LG-007: Empty email and empty password shows required-field error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.clickLogin();
      await loginAssertions.assertEmailFieldRequired();
    },
  );

  // TC-LG-008
  test(
    "TC-LG-008: Remember Me ON persists email but not password after logout",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.fillEmail(VALID_USER.email);
      await loginActions.fillPassword(VALID_USER.password);
      await loginActions.checkRememberMe();
      await loginActions.clickLogin();
      await loginAssertions.assertOnDashboard();
      await loginActions.logout();
      await loginActions.goto();
      await loginAssertions.assertEmailPrefilled(VALID_USER.email);
      await loginAssertions.assertPasswordEmpty();
    },
  );

  // TC-LG-009
  test(
    "TC-LG-009: Remember Me OFF clears both fields after logout",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.fillEmail(VALID_USER.email);
      await loginActions.fillPassword(VALID_USER.password);
      await loginActions.uncheckRememberMe();
      await loginActions.clickLogin();
      await loginAssertions.assertOnDashboard();
      await loginActions.logout();
      await loginActions.goto();
      await loginAssertions.assertEmailEmpty();
      await loginAssertions.assertPasswordEmpty();
    },
  );

  // TC-LG-013
  test(
    "TC-LG-013: Forgot Password click shows reset popup",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.clickForgotPassword();
      await loginAssertions.assertForgotPasswordPopup();
    },
  );

  // TC-LG-014 (parameterized)
  for (const invalidEmail of INVALID_EMAIL_FORMATS) {
    test(
      `TC-LG-014: Invalid email format "${invalidEmail}" shows error`,
      { tag: ["@regression"] },
      async ({ loginActions, loginAssertions }) => {
        await loginActions.login(invalidEmail, VALID_USER.password);
        await loginAssertions.assertLoginError();
      },
    );
  }

  // TC-LG-015
  test(
    "TC-LG-015: Password field is masked by default",
    { tag: ["@regression"] },
    async ({ loginAssertions }) => {
      await loginAssertions.assertPasswordMasked();
    },
  );

  // TC-LG-016
  test(
    "TC-LG-016: Eye icon click reveals password text",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.fillPassword(VALID_USER.password);
      await loginActions.clickEyeIcon();
      await loginAssertions.assertPasswordVisible();
    },
  );

  // TC-LG-017
  test(
    "TC-LG-017: Second eye icon click masks password again",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.fillPassword(VALID_USER.password);
      await loginActions.clickEyeIcon();
      await loginActions.clickEyeIcon();
      await loginAssertions.assertPasswordMasked();
    },
  );

  // TC-LG-018
  test(
    "TC-LG-018: Email with leading/trailing spaces is trimmed and login succeeds",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(EMAIL_WITH_SPACES, VALID_USER.password);
      await loginAssertions.assertOnDashboard();
    },
  );

  // TC-LG-019
  test(
    "TC-LG-019: Password is case-sensitive — wrong case is rejected",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(VALID_USER.email, WRONG_CASE_PASSWORD);
      await loginAssertions.assertLoginError();
    },
  );

  // TC-LG-020
  test(
    "TC-LG-020: Email is case-insensitive — uppercase email logs in successfully",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(UPPERCASE_EMAIL, VALID_USER.password);
      await loginAssertions.assertOnDashboard();
    },
  );

  // TC-LG-021
  test(
    "TC-LG-021: Very long email is rejected with error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(LONG_EMAIL, VALID_USER.password);
      await loginAssertions.assertLoginError();
    },
  );

  // TC-LG-022
  test(
    "TC-LG-022: Very long password is rejected with error",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(VALID_USER.email, LONG_PASSWORD);
      await loginAssertions.assertLoginError();
    },
  );

  // TC-LG-023
  test(
    "TC-LG-023: SQL injection in email field is rejected safely",
    { tag: ["@regression"] },
    async ({ loginActions, loginAssertions }) => {
      await loginActions.login(SQL_INJECTION_EMAIL, VALID_USER.password);
      await loginAssertions.assertLoginError();
    },
  );
});
