// All values here come from the test case spec.
// Do NOT update these based on observed UI behavior.

export const REVIEW_BOOK_URL_FRAGMENT = /ebookings\/review-and-book/;

// ── Happy-path search input (TC-SR-001) ───────────────
export const VALID_SEARCH = {
  origin: "BCN",
  destination: "BKK",
  goodsType: "General Cargo",
  units: "1",
  length: "10",
  width: "10",
  height: "10",
  weight: "100",
};

// Fields that the parameterized required-field tests may skip.
// Used by SearchActions.fillValidBoxesSearch(skip?).
export type ExcludedField =
  | "origin"
  | "destination"
  | "departureDate"
  | "goodsType"
  | "units"
  | "length"
  | "width"
  | "height"
  | "weight";

// ── TC-SR-037: Boxes calculator (2 units, 50x40x30 CM, 100 Kg) ──
export const BOXES_CALC_INPUT = {
  units: "2",
  length: "50",
  width: "40",
  height: "30",
  weight: "100",
};
export const BOXES_CALC_EXPECTED = {
  cbm: "0.12",
  grossWeight: "200",
  volumetricWeight: "20.0",
  chargeableWeight: "200.0",
};

// ── TC-SR-047/TC-SR-054: Total Shipment ──
export const TOTAL_SHIPMENT_CBM_KG_INPUT = {
  units: "5",
  totalVolume: "2",
  totalWeight: "200",
};
export const TOTAL_SHIPMENT_CBM_KG_EXPECTED = {
  units: "5",
  volume: "2",
  volumeUnit: "CBM",
  grossWeight: "200",
  weightUnit: "kg",
  volumetricWeight: "333.3",
  chargeableWeight: "333.3",
};

// ── TC-SR-055: Total Shipment calculator (CFT / LB) ──
export const TOTAL_SHIPMENT_CFT_LB_INPUT = {
  units: "5",
  totalVolume: "2",
  totalWeight: "200",
};
export const TOTAL_SHIPMENT_CFT_LB_EXPECTED = {
  units: "5",
  volume: "2",
  volumeUnit: "CFT",
  grossWeight: "200",
  weightUnit: "lb",
  volumetricWeight: "20.8",
  chargeableWeight: "200.0",
};

// ── TC-SR-065: Valid ULD Search ───────────────────────
export const ULD_VALID = { units: "1", uldType: "AKH - LD3-45", weight: "500" };

// ── TC-SR-070: ULD Shipment Summary ──────────────────
export const ULD_SUMMARY_INPUT = {
  units: "1",
  uldType: "AKH - LD3-45",
  weight: "1",
};
export const ULD_SUMMARY_EXPECTED = {
  units: "1",
  volume: "3",
  volumeUnit: "CBM",
  grossWeight: "1",
  weightUnit: "kg",
  volumetricWeight: "500.0",
  chargeableWeight: "500.0",
};

export const RESULTS_PAGE_URL = /ebookings\/dynamic-results/;
