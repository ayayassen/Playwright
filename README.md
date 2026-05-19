# WebCargo QA — Playwright Test Automation

Automated test suite for [WebCargo](https://alpha.webcargonet.com) (alpha environment), covering the Login, Search, Select Rates, and End-to-End Booking flows.

Built with **Playwright** and **TypeScript**, using the Page Object Model pattern.

---

## Design Pattern

The framework follows the **Page Object Model (POM)** design pattern to improve:

- **Maintainability** — UI changes are isolated to a single class, not scattered across tests
- **Reusability** — action and assertion classes are shared across specs
- **Separation of concerns** — test logic lives in specs; UI interaction lives in page objects
- **Scalability** — new flows are added by creating new page classes without touching existing tests

Each application flow has two dedicated classes:

| Class         | Responsibility                                                       |
| ------------- | -------------------------------------------------------------------- |
| `*Actions`    | Interacts with the UI (filling fields, clicking buttons, navigating) |
| `*Assertions` | Verifies expected outcomes using Playwright `expect`                 |

All locators are defined as **private getters** inside their class, keeping them co-located with the methods that use them and preventing leakage into test files.

---

## Project Structure

```
├── fixtures/
│   └── index.ts                   # Extends Playwright test with POM fixtures
├── pages/
│   ├── login/
│   │   ├── loginActions.ts
│   │   └── loginAssertions.ts
│   ├── search/
│   │   ├── searchActions.ts
│   │   └── searchAssertions.ts
│   ├── selectRates/
│   │   ├── selectRatesActions.ts
│   │   └── selectRatesAssertions.ts
│   └── book/
│       ├── bookActions.ts
│       └── bookAssertions.ts
├── test-data/
│   ├── loginData.ts
│   ├── searchData.ts
│   └── routes.ts
├── tests/
│   ├── auth.setup.ts              # One-time login; saves storage state
│   ├── login.spec.ts              # TC-LG-* (Login Flow)
│   ├── search.spec.ts             # TC-SR-* (Search Flow)
│   └── e2e.spec.ts                # TC-BOOK-* (End-to-End / Booking)
└── playwright.config.ts
```

---

## Prerequisites

- Node.js 18+
- Playwright browsers installed

---

## Setup

```bash
npm install
npx playwright install chromium
```

---

## Running Tests

**Full suite:**

```bash
npx playwright test
```

**Single spec:**

```bash
npx playwright test tests/login.spec.ts
```

**Single test by TC ID:**

```bash
npx playwright test --grep "TC-LG-001"
```

**Smoke tests only:**

```bash
npx playwright test --grep @smoke
```

**Regression tests only:**

```bash
npx playwright test --grep @regression
```

**View HTML report:**

```bash
npx playwright show-report
```

---

## Authentication

Tests run authenticated by default. `auth.setup.ts` logs in once and saves the browser storage state to `playwright/.auth/user.json`. All specs reuse this session via `storageState` in `playwright.config.ts`, so no test repeats the login flow unnecessarily.

Tests that exercise the login form override this with an empty storage state:

```typescript
test.use({ storageState: { cookies: [], origins: [] } });
```

The credentials used are defined in `test-data/loginData.ts`.

---

## Automated Test Suite

The full automated suite comprises **41 Playwright tests** across three flows, consolidated using parameterization to eliminate duplication while maintaining full coverage.

| Flow          | Tests  | @smoke | @regression |
| ------------- | ------ | ------ | ----------- |
| Login         | 20     | 1      | 19          |
| Search        | 19     | 1      | 18          |
| E2E / Booking | 2      | 1      | 1           |
| **Total**     | **41** | **3**  | **38**      |

`@smoke` tests cover the critical happy path and run on every deployment.
`@regression` tests run on full release cycles and cover input validation, alternative calculation methods, and edge-case flows.

### Select Rates and Booking — Implicit E2E Coverage

There is no dedicated spec file for the Select Rates (TC-DR-\*) or Booking (TC-BOOK-\*) flows. These are not automated in isolation — they are implicitly covered by the two E2E tests:

- **TC-BOOK-006** (`@smoke`) — full flow: Login → Search → Select Rate → Review & Book → Booking Confirmation
- **TC-BOOK-011** (`@regression`) — shipment data and rate details correctly pre-populated on the Review & Book page

Both tests traverse the Select Rates page as part of the flow, validating that rates are displayed, selectable, and correctly passed through to the booking step. The `selectRates/` and `book/` page objects exist to support these E2E tests.

---

## Prioritization Rationale

**High Priority** — Core E2E flow and authentication: business-critical, high impact on all users. Failures here block the entire platform.

**Medium Priority** — Input validation and alternative calculation scenarios: important for data integrity and system reliability.

**Low Priority** — Rare edge cases: included only where failure carries meaningful business impact.

### Automation Decision Criteria

Cases not automated as standalone tests are either exploratory in nature, require visual or manual judgment (autocomplete UX, dropdown rendering, layout), are low-frequency edge cases fully covered by the happy-path smoke test, or test UI behavior better verified through manual exploratory testing.

---

## Configuration

Key settings in `playwright.config.ts`:

| Setting     | Value                            |
| ----------- | -------------------------------- |
| Base URL    | `https://alpha.webcargonet.com/` |
| Browser     | Chromium                         |
| Parallelism | Full (local) / 1 worker (CI)     |
| Retries     | 0 (local) / 1 (CI)               |
| Trace       | On first retry                   |
| Screenshot  | On failure                       |
| Reporter    | List + HTML                      |

---

## CI

On CI (`CI=true`), tests run sequentially (`workers: 1`) with 1 retry per failed test. `forbidOnly` is enabled to prevent accidentally committed `test.only` calls from passing.
