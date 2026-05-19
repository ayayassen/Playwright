import { test as setup } from '@playwright/test';
import { mkdirSync } from 'fs';
import { dirname } from 'path';
import { LoginActions } from '../pages/login/loginActions';
import { LoginAssertions } from '../pages/login/loginAssertions';
import { VALID_USER } from '../test-data/loginData';

// One-time UI login. The resulting browser storage (cookies + localStorage)
// is written to this file and reused by every other test via the
// `storageState` option in playwright.config.ts.
const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  // Ensure the parent directory exists before Playwright tries to write.
  mkdirSync(dirname(authFile), { recursive: true });

  const loginActions = new LoginActions(page);
  const loginAssertions = new LoginAssertions(page);

  await loginActions.goto();
  await loginActions.login(VALID_USER.email, VALID_USER.password);
  await loginAssertions.assertOnDashboard();

  await page.context().storageState({ path: authFile });
  console.log(`[auth.setup] Storage state saved to ${authFile}`);
});
