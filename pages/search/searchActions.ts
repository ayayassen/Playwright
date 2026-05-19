import { Page } from "@playwright/test";
import { VALID_SEARCH, ExcludedField, RESULTS_PAGE_URL } from "../../test-data/searchData";

export class SearchActions {
  constructor(private readonly page: Page) {}

  // ─── Locators ──────────────────────────────────────────────────────────────

  // Origin/destination are placeholder spans that reveal a real text input on click.
  // Origin uses data-cy="address-placeholder"; destination uses data-cy="airport-placeholder".
  private get originPlaceholder() {
    return this.page
      .locator('[data-cy="address-placeholder"]')
      .filter({ hasText: /origin/i });
  }

  private get destinationPlaceholder() {
    return this.page
      .locator('[data-cy="airport-placeholder"]')
      .filter({ hasText: /destination/i });
  }

  private get departureDateInput() {
    return this.page.locator('[data-cy="departureDate"]');
  }

  private get searchButton() {
    return this.page.getByRole("button", { name: /search flights and rates/i });
  }

  // Calculation method options
  private get calcByBoxesOption() {
    return this.page.getByText("Calculate by boxes", { exact: false });
  }

  private get calcByTotalShipmentOption() {
    return this.page.locator('[data-cy="calculateByTotalShipment"]');
  }

  private get calcByULDOption() {
    return this.page.getByText("ULD", { exact: true });
  }

  // Boxes fields
  private get unitsInput() {
    return this.page.locator('[data-cy="units-0"]');
  }
  private get lengthInput() {
    return this.page.locator('[data-cy="length-0"]');
  }
  private get widthInput() {
    return this.page.locator('[data-cy="width-0"]');
  }
  private get heightInput() {
    return this.page.locator('[data-cy="height-0"]');
  }
  private get weightInput() {
    return this.page.locator('[data-cy="weight-0"]');
  }

  // Total Shipment fields
  private get totalShipmentUnitsInput() {
    return this.page.locator('[data-cy="totalUnits"]');
  }

  private get totalVolumeInput() {
    return this.page.locator('[data-cy="totalVolume"]');
  }

  private get totalShipmentWeightInput() {
    return this.page.locator('[data-cy="total_weight"]');
  }

  // Unit toggles — Ant Design select dropdowns (Total Shipment mode)
  private get volumeUnitSelect() {
    return this.page.locator('[data-cy="switchCBMtoCFT"]');
  }

  private get weightUnitSelect() {
    return this.page.locator('[data-cy="switchKgToLb"]');
  }

  // Add-row button (Boxes mode)
  private get addRowButton() {
    return this.page
      .getByRole("button", { name: /add row|\+ add|^\+$/i })
      .last();
  }

  private constraintCheckbox(index: 0 | 1) {
    const cy = index === 0 ? "weight_less" : "dimension_less";
    return this.page.locator(`[data-cy="${cy}"]`);
  }

  private get warningModal() {
    return this.page.getByRole("dialog");
  }
  private get modalConfirmButton() {
    return this.warningModal.getByRole("button", {
      name: /ok, take me there/i,
    });
  }
  private get modalDismissButton() {
    return this.warningModal.getByRole("button", { name: /take me back/i });
  }

  async selectUldType(index: number, uldType: string) {
    const dropdown = this.page.locator(`[data-test-id="uldType-${index}"]`);

    await dropdown.click();
    await this.page.getByText(uldType, { exact: true }).click();
  }

  private get uldVolumeInput() {
    return this.page.getByPlaceholder(/volume/i).first();
  }

  private uldWeightInput(index: number) {
    return this.page.locator(`[data-test-id="uldTotalWeight-${index}"]`);
  }

  async fillULDWeight(index: number, weight: string | number) {
    const input = this.uldWeightInput(index);

    await input.waitFor({ state: "visible" });
    await input.fill(String(weight));
  }

  // ─── Navigation ────────────────────────────────────────────────────────────

  async goto() {
    await this.page.goto("/ajaxnew/#ebookings/search-and-book");
  }

  // ─── Origin / Destination ──────────────────────────────────────────────────

  async fillOrigin(code: string) {
    await this.originPlaceholder.click();
    await this.page.locator(":focus").fill(code);
    await this.page
      .getByRole("option", { name: new RegExp(code, "i") })
      .first()
      .click();
  }

  async fillDestination(code: string) {
    await this.destinationPlaceholder.click();
    await this.page.locator(":focus").fill(code);
    await this.page
      .getByRole("option", { name: new RegExp(code, "i") })
      .first()
      .click();
  }

  // ─── Departure Date ────────────────────────────────────────────────────────

  async fillDepartureDate() {
    await this.departureDateInput.click();
    // Ant Design calendar — click the "Today" footer shortcut
    await this.page.locator(".ant-calendar-today-btn").click();
  }

  async fillPastDepartureDate() {
    await this.departureDateInput.click();
    // Click yesterday's cell: today's cell minus 1 day
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const day = String(yesterday.getDate());
    await this.page
      .locator(".ant-calendar-date")
      .filter({ hasText: new RegExp(`^${day}$`) })
      .first()
      .click();
  }

  // ─── Goods Type ────────────────────────────────────────────────────────────

  async selectGoodsType(goodsType: string) {
    await this.page.locator('[data-cy="goodsTypeCommodity"]').click();
    await this.page.locator(`[data-cy="${goodsType}"]`).click();
  }

  // ─── Calculation Method ────────────────────────────────────────────────────

  async selectCalculateByBoxes() {
    await this.calcByBoxesOption.click();
  }

  async selectCalculateByTotalShipment() {
    await this.calcByTotalShipmentOption.click();
  }

  async selectCalculateByULD() {
    await this.calcByULDOption.click();
  }

  // ─── Boxes ─────────────────────────────────────────────────────────────────

  async fillUnits(units: string) {
    await this.unitsInput.fill(units);
  }

  async fillDimensions(length: string, width: string, height: string) {
    await this.lengthInput.fill(length);
    await this.widthInput.fill(width);
    await this.heightInput.fill(height);
  }

  async fillWeight(weight: string) {
    await this.weightInput.fill(weight);
  }

  async fillBoxesData(data: {
    units: string;
    length: string;
    width: string;
    height: string;
    weight: string;
  }) {
    await this.fillUnits(data.units);
    await this.fillDimensions(data.length, data.width, data.height);
    await this.fillWeight(data.weight);
  }

  async addBoxRow(data: {
    units: string;
    length: string;
    width: string;
    height: string;
    weight: string;
  }) {
    await this.addRowButton.click();

    const units = this.page.locator('[data-cy="units-1"]');
    const length = this.page.locator('[data-cy="length-1"]');
    const width = this.page.locator('[data-cy="width-1"]');
    const height = this.page.locator('[data-cy="height-1"]');
    const weight = this.page.locator('[data-cy="weight-1"]');

    await units.fill(data.units);
    await length.fill(data.length);
    await width.fill(data.width);
    await height.fill(data.height);
    await weight.fill(data.weight);
  }

  // ─── Unit Toggles ──────────────────────────────────────────────────────────

  async setDimensionUnit(unit: "CM" | "IN") {
    const value = unit === "CM" ? "CBM" : "CFT";
    await this.volumeUnitSelect.click();
    await this.page
      .locator(".ant-select-dropdown")
      .getByText(value, { exact: true })
      .click();
  }

  async setWeightUnit(unit: "Kg" | "Lb") {
    const value = unit === "Kg" ? "KG" : "LB";
    await this.weightUnitSelect.click();
    await this.page
      .locator(".ant-select-dropdown")
      .getByText(value, { exact: true })
      .click();
  }

  // ─── Constraint Checkboxes / Warning Modal ────────────────────────────────

  async uncheckConstraint(index: 0 | 1) {
    await this.constraintCheckbox(index).uncheck();
  }

  async confirmWarningModal() {
    await this.modalConfirmButton.click();
  }

  async dismissWarningModal() {
    await this.modalDismissButton.click();
  }

  // ─── Total Shipment ────────────────────────────────────────────────────────

  async fillTotalShipmentSummary(
    units: string,
    totalVolume: string,
    totalWeight: string,
  ) {
    await this.totalShipmentUnitsInput.fill(units);
    await this.totalVolumeInput.fill(totalVolume);
    await this.totalShipmentWeightInput.fill(totalWeight);
  }

  // ─── ULD ───────────────────────────────────────────────────────────────────

  async fillULDData(data: {
    units: string;
    uldType: string;
    weight: string;
    volume?: string;
  }) {
    await this.fillUnits(data.units);
    await this.selectUldType(0, data.uldType);
    await this.fillULDWeight(0, data.weight);
    if (data.volume !== undefined) {
      await this.uldVolumeInput.fill(data.volume);
    }
  }

  // ─── Search ────────────────────────────────────────────────────────────────

  async clickSearch() {
    await this.searchButton.click();
  }

  // ─── Convenience helpers ───────────────────────────────────────────────────

  // Fills origin, destination, today's date, and goods type — shared prefix for Total Shipment and ULD tests.
  async fillCommonFields() {
    await this.fillOrigin(VALID_SEARCH.origin);
    await this.fillDestination(VALID_SEARCH.destination);
    await this.fillDepartureDate();
    await this.selectGoodsType(VALID_SEARCH.goodsType);
  }

  // Fill a valid Boxes-mode search, optionally skipping ONE field.
  // Used by parameterized required-field tests (TC-SR-002, 003, 010, 014, 018–022).
  async fillValidBoxesSearch(skip?: ExcludedField) {
    if (skip !== "origin") await this.fillOrigin(VALID_SEARCH.origin);
    if (skip !== "destination")
      await this.fillDestination(VALID_SEARCH.destination);
    if (skip !== "departureDate") await this.fillDepartureDate();
    if (skip !== "goodsType")
      await this.selectGoodsType(VALID_SEARCH.goodsType);
    await this.selectCalculateByBoxes();
    if (skip !== "units") await this.unitsInput.fill(VALID_SEARCH.units);
    if (skip !== "length") await this.lengthInput.fill(VALID_SEARCH.length);
    if (skip !== "width") await this.widthInput.fill(VALID_SEARCH.width);
    if (skip !== "height") await this.heightInput.fill(VALID_SEARCH.height);
    if (skip !== "weight") await this.weightInput.fill(VALID_SEARCH.weight);
  }

  async performHappyPathSearch() {
    await this.fillValidBoxesSearch();
    await this.clickSearch();
    await this.page.waitForURL(RESULTS_PAGE_URL);
  }
}
