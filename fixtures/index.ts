import { test as base } from '@playwright/test';
import { LoginActions } from '../pages/login/loginActions';
import { LoginAssertions } from '../pages/login/loginAssertions';
import { SearchActions } from '../pages/search/searchActions';
import { SearchAssertions } from '../pages/search/searchAssertions';
import { SelectRatesActions } from '../pages/selectRates/selectRatesActions';
import { SelectRatesAssertions } from '../pages/selectRates/selectRatesAssertions';
import { BookActions } from '../pages/book/bookActions';
import { BookAssertions } from '../pages/book/bookAssertions';

// Authentication is handled globally via playwright.config.ts `storageState`
// (see tests/auth.setup.ts). Tests start already logged in unless a spec
// explicitly overrides storageState to empty (e.g. login.spec.ts, e2e.spec.ts login-flow tests).
type Fixtures = {
  loginActions: LoginActions;
  loginAssertions: LoginAssertions;
  searchActions: SearchActions;
  searchAssertions: SearchAssertions;
  selectRatesActions: SelectRatesActions;
  selectRatesAssertions: SelectRatesAssertions;
  bookActions: BookActions;
  bookAssertions: BookAssertions;
};

export const test = base.extend<Fixtures>({
  loginActions: async ({ page }, use) => {
    await use(new LoginActions(page));
  },
  loginAssertions: async ({ page }, use) => {
    await use(new LoginAssertions(page));
  },
  searchActions: async ({ page }, use) => {
    await use(new SearchActions(page));
  },
  searchAssertions: async ({ page }, use) => {
    await use(new SearchAssertions(page));
  },
  selectRatesActions: async ({ page }, use) => {
    await use(new SelectRatesActions(page));
  },
  selectRatesAssertions: async ({ page }, use) => {
    await use(new SelectRatesAssertions(page));
  },
  bookActions: async ({ page }, use) => {
    await use(new BookActions(page));
  },
  bookAssertions: async ({ page }, use) => {
    await use(new BookAssertions(page));
  },
});

export { expect } from '@playwright/test';
