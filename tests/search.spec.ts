import { test } from "../fixtures";
import {
  VALID_SEARCH,
  BOXES_CALC_INPUT,
  BOXES_CALC_EXPECTED,
  TOTAL_SHIPMENT_CBM_KG_INPUT,
  TOTAL_SHIPMENT_CBM_KG_EXPECTED,
  TOTAL_SHIPMENT_CFT_LB_INPUT,
  TOTAL_SHIPMENT_CFT_LB_EXPECTED,
  ULD_VALID,
  ULD_SUMMARY_INPUT,
  ULD_SUMMARY_EXPECTED,
} from "../test-data/searchData";
import { NO_RATES_ROUTE } from "../test-data/routes";

test.describe("Search Flow", () => {
  test.beforeEach(async ({ searchActions }) => {
    await searchActions.goto();
  });

  // ── Origin / Destination ───────────────────────────────────────────────

  // TC-SR-001
  test(
    "TC-SR-001: Valid search with all required fields returns results",
    { tag: ["@smoke"] },
    async ({ searchActions, selectRatesAssertions }) => {
      await searchActions.fillValidBoxesSearch();
      await searchActions.clickSearch();
      await selectRatesAssertions.assertOnResultsPage();
      await selectRatesAssertions.assertRatesDisplayed();
      await selectRatesAssertions.assertCardWithValues("BCN", "BKK");
    },
  );

  // TC-SR-002
  test(
    "TC-SR-002: Missing Origin shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("origin");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // TC-SR-003
  test(
    "TC-SR-003: Missing Destination shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("destination");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // ── Goods Type ─────────────────────────────────────────────────────────

  // TC-SR-014
  test(
    "TC-SR-014: Missing Goods Type shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("goodsType");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // ── Calculate by Boxes — required-field validation ─────────────────────

  // TC-SR-018
  test(
    "TC-SR-018: Missing Units Box shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("units");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // TC-SR-019
  test(
    "TC-SR-019: Missing Length Box shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("length");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // TC-SR-020
  test(
    "TC-SR-020: Missing Width Box shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("width");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // TC-SR-021
  test(
    "TC-SR-021: Missing Height Box shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("height");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // TC-SR-022
  test(
    "TC-SR-022: Missing Weight Box shows required-fields validation",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillValidBoxesSearch("weight");
      await searchActions.clickSearch();
      await searchAssertions.assertRequiredFieldsValidationError();
    },
  );

  // ── Calculate by Boxes — calculator + unit toggles + multi-row ─────────

  // TC-SR-037
  test(
    "TC-SR-037: Shipment calculator auto-computes CBM, G.W., V.W., C.W.",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByBoxes();
      await searchActions.fillBoxesData(BOXES_CALC_INPUT);
      await searchAssertions.assertBoxesCalculator(BOXES_CALC_EXPECTED);
    },
  );

  // ── Calculate by Total Shipment ────────────────────────────────────────

  // TC-SR-047
  test(
    "TC-SR-047: Valid search using Calculate by Total Shipment returns results",
    { tag: ["@regression"] },
    async ({ searchActions, selectRatesAssertions }) => {
      await searchActions.fillCommonFields();
      await searchActions.selectCalculateByTotalShipment();
      await searchActions.fillTotalShipmentSummary(
        TOTAL_SHIPMENT_CBM_KG_INPUT.units,
        TOTAL_SHIPMENT_CBM_KG_INPUT.totalVolume,
        TOTAL_SHIPMENT_CBM_KG_INPUT.totalWeight,
      );
      await searchActions.clickSearch();
      await selectRatesAssertions.assertRatesDisplayed();
    },
  );

  // TC-SR-054
  test(
    "TC-SR-054: Total Shipment calculator computes correctly (CBM / Kg)",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByTotalShipment();
      await searchActions.setDimensionUnit("CM");
      await searchActions.setWeightUnit("Kg");
      await searchActions.fillTotalShipmentSummary(
        TOTAL_SHIPMENT_CBM_KG_INPUT.units,
        TOTAL_SHIPMENT_CBM_KG_INPUT.totalVolume,
        TOTAL_SHIPMENT_CBM_KG_INPUT.totalWeight,
      );
      await searchAssertions.assertShipmentSummary(
        TOTAL_SHIPMENT_CBM_KG_EXPECTED,
      );
    },
  );

  // TC-SR-055
  test(
    "TC-SR-055: Total Shipment calculator computes correctly (CFT / LB)",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByTotalShipment();
      await searchActions.setDimensionUnit("IN");
      await searchActions.setWeightUnit("Lb");
      await searchActions.fillTotalShipmentSummary(
        TOTAL_SHIPMENT_CFT_LB_INPUT.units,
        TOTAL_SHIPMENT_CFT_LB_INPUT.totalVolume,
        TOTAL_SHIPMENT_CFT_LB_INPUT.totalWeight,
      );
      await searchAssertions.assertShipmentSummary(
        TOTAL_SHIPMENT_CFT_LB_EXPECTED,
      );
    },
  );

  // ── Constraint checkboxes / warning modal ──────────────────────────────

  // TC-SR-057
  test(
    "TC-SR-057: Total Shipment Unchecking both constraint checkboxes opens warning modal",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByTotalShipment();
      await searchActions.uncheckConstraint(0);
      await searchActions.uncheckConstraint(1);
      await searchAssertions.assertWarningModalVisible();
    },
  );

  // TC-SR-059
  test(
    "TC-SR-059: Accepting declaration in warning modal switches to Calculate by Boxes",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByTotalShipment();
      await searchActions.uncheckConstraint(0);
      await searchActions.uncheckConstraint(1);
      await searchAssertions.assertWarningModalVisible();
      await searchActions.confirmWarningModal();
      await searchAssertions.assertWarningModalClosed();
      await searchAssertions.assertCalculateByBoxesSelected();
    },
  );

  // TC-SR-060
  test(
    "TC-SR-060: Dismissing the warning modal restores both constraint checkboxes",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByTotalShipment();
      await searchActions.uncheckConstraint(0);
      await searchActions.uncheckConstraint(1);
      await searchAssertions.assertWarningModalVisible();
      await searchActions.dismissWarningModal();
      await searchAssertions.assertWarningModalClosed();
      await searchAssertions.assertConstraintsChecked();
    },
  );

  // ── ULD ────────────────────────────────────────────────────────────────

  // TC-SR-065
  test(
    "TC-SR-065: Valid search using ULD method returns results",
    { tag: ["@regression"] },
    async ({ searchActions, selectRatesAssertions }) => {
      await searchActions.fillCommonFields();
      await searchActions.selectCalculateByULD();
      await searchActions.fillULDData({
        units: ULD_VALID.units,
        uldType: ULD_VALID.uldType,
        weight: ULD_VALID.weight,
      });
      await searchActions.clickSearch();
      await selectRatesAssertions.assertRatesDisplayed();
    },
  );

  // TC-SR-070
  test(
    "TC-SR-070: ULD shipment summary calculates correctly",
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.selectCalculateByULD();
      await searchActions.fillULDData(ULD_SUMMARY_INPUT);
      await searchAssertions.assertShipmentSummary(ULD_SUMMARY_EXPECTED);
    },
  );

  // ── General behaviour ──────────────────────────────────────────────────

  // TC-SR-075
  test(
    'TC-SR-075: Route with no available rates shows "No results found"',
    { tag: ["@regression"] },
    async ({ searchActions, searchAssertions }) => {
      await searchActions.fillOrigin(NO_RATES_ROUTE.origin);
      await searchActions.fillDestination(NO_RATES_ROUTE.destination);
      await searchActions.fillDepartureDate();
      await searchActions.selectGoodsType(VALID_SEARCH.goodsType);
      await searchActions.selectCalculateByBoxes();
      await searchActions.fillBoxesData({
        units: VALID_SEARCH.units,
        length: VALID_SEARCH.length,
        width: VALID_SEARCH.width,
        height: VALID_SEARCH.height,
        weight: VALID_SEARCH.weight,
      });
      await searchActions.clickSearch();
      await searchAssertions.assertNoResultsMessage();
    },
  );
});
