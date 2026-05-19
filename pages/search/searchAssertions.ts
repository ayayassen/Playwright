import { Page, expect } from "@playwright/test";
import { RESULTS_PAGE_URL } from "../../test-data/searchData";
import {
  SEARCH_RESULTS,
  VALIDATION_MESSAGES,
} from "../../test-data/expectedMessages";

export class SearchAssertions {
  constructor(private readonly page: Page) {}

  // ─── Locators ─────────────────────────────────────────────────────────────

  private get calcCBM() {
    return this.page.locator('[data-cy="totalPackage"]').getByText(/CBM/i);
  }
  private get totalPackage() {
    return this.page.locator('[data-cy="totalPackage"]');
  }
  private get shipmentSummary() {
    return this.page.locator('[class*="total"]').filter({ hasText: /G\.W\./ }).first();
  }

  private get warningModal() {
    return this.page.getByRole("dialog");
  }

  private get calculateByBoxesRadio() {
    return this.page.locator('[data-cy="calculateByBoxes"]');
  }

  private get weightConstraintCheckbox() {
    return this.page.locator('[data-cy="weight_less"]');
  }

  private get dimensionConstraintCheckbox() {
    return this.page.locator('[data-cy="dimension_less"]');
  }

  // ─── Page-level assertions ────────────────────────────────────────────────

  async assertNoResultsMessage() {
    await expect(
      this.page.getByText(SEARCH_RESULTS.noResultsHeading),
    ).toBeVisible();
  }

  async assertRequiredFieldsValidationError() {
    // Spec-defined message: "To continue, please complete all the required fields."
    await expect(
      this.page.getByText(VALIDATION_MESSAGES.requiredFieldsError, {
        exact: false,
      }),
    ).toBeVisible();
  }

  // ─── Calculator (Boxes) ───────────────────────────────────────────────────

  async assertBoxesCalculator(expected: {
    cbm: string;
    grossWeight: string;
    volumetricWeight: string;
    chargeableWeight: string;
  }) {
    await expect(this.calcCBM).toContainText(`${expected.cbm} CBM`);
    await expect(this.totalPackage).toContainText(
      `G.W. ${expected.grossWeight} kg`,
    );
    await expect(this.totalPackage).toContainText(
      `V.W. ${expected.volumetricWeight} kg`,
    );
    await expect(this.totalPackage).toContainText(
      `C.W. ${expected.chargeableWeight} kg`,
    );
  }

  // ─── Shipment Summary (Total Shipment + ULD) ──────────────────────────────

  async assertShipmentSummary(expected: {
    units: string;
    volume: string;
    volumeUnit: string;
    grossWeight: string;
    weightUnit: string;
    volumetricWeight: string;
    chargeableWeight: string;
  }) {
    const summary = this.shipmentSummary;
    await expect(summary).toContainText(`${expected.units} Units`);
    await expect(summary).toContainText(
      `${expected.volume} ${expected.volumeUnit}`,
    );
    await expect(summary).toContainText(
      `G.W. ${expected.grossWeight} ${expected.weightUnit}`,
    );
    await expect(summary).toContainText(
      `V.W. ${expected.volumetricWeight} ${expected.weightUnit}`,
    );
    await expect(summary).toContainText(
      `C.W. ${expected.chargeableWeight} ${expected.weightUnit}`,
    );
  }

  // ─── Modal / Constraint Checkboxes ────────────────────────────────────────

  async assertWarningModalVisible() {
    await expect(this.warningModal).toBeVisible();
  }

  async assertWarningModalClosed() {
    await expect(this.warningModal).toBeHidden();
  }

  async assertCalculateByBoxesSelected() {
    await expect(this.calculateByBoxesRadio).toBeChecked();
  }

  async assertConstraintsChecked() {
    await expect(this.weightConstraintCheckbox).toBeChecked();
    await expect(this.dimensionConstraintCheckbox).toBeChecked();
  }
}
