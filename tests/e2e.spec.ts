import { test } from "../fixtures";
import { VALID_USER } from "../test-data/loginData";
import { VALID_SEARCH } from "../test-data/searchData";

test.describe("End-to-End — Authenticated", () => {
  // TC-BOOK-011
  test("TC-BOOK-011: Shipment data and Rate details is pre-populated on Review and Book page (Search → Select Rate → Review)", { tag: ['@regression'] }, async ({
    searchActions,
    selectRatesActions,
    bookAssertions,
  }) => {
    await searchActions.goto();
    await searchActions.performHappyPathSearch();
    const rateDetails = await selectRatesActions.getFirstRateDetails();
    await selectRatesActions.selectFirstRate();
    await bookAssertions.assertOnReviewAndBookPage();
    await bookAssertions.assertShipmentDataPrePopulated({
      origin: VALID_SEARCH.origin,
      destination: VALID_SEARCH.destination,
      goodsType: VALID_SEARCH.goodsType,
      units: VALID_SEARCH.units,
      length: VALID_SEARCH.length,
      width: VALID_SEARCH.width,
      height: VALID_SEARCH.height,
      weight: VALID_SEARCH.weight,
    });
    await bookAssertions.assertRateDetails(rateDetails);
  });
});

test.describe("End-to-End — Login Flow", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // TC-BOOK-006
  test("TC-BOOK-006: Successful shipment booking (full flow: Login → Search → Select Rate → Review & Book)", { tag: ['@smoke'] }, async ({
    loginActions,
    loginAssertions,
    searchActions,
    selectRatesActions,
    bookActions,
    bookAssertions,
  }) => {
    await loginActions.goto();
    await loginActions.login(VALID_USER.email, VALID_USER.password);
    await loginAssertions.assertOnDashboard();
    await searchActions.performHappyPathSearch();
    await selectRatesActions.selectFirstRate();
    await bookActions.fillRequiredFields();
    await bookActions.clickBookShipment();
    await bookAssertions.assertBookingConfirmed();
  });
});
