import { Page } from "@playwright/test";

export class BookActions {
  constructor(private readonly page: Page) {}

  private get awbNumberDropdown() {
    return this.page.locator('[data-cy="awbTypeOptions"]');
  }

  private get awbTypeDropdown() {
    return this.page.locator('[data-cy="awbTypeDropdown"]');
  }

  private get awbAutomaticallyGeneratedOption() {
    return this.page.getByRole("option", { name: "Automatically Generated" });
  }

  private get bookShipmentButton() {
    return this.page.getByRole("button", { name: /book this shipment/i });
  }

  async fillRequiredFields() {
    await this.awbNumberDropdown.click();
    await this.awbAutomaticallyGeneratedOption.click();
    await this.awbTypeDropdown.scrollIntoViewIfNeeded();
    await this.awbTypeDropdown.click();
    await this.page.keyboard.press("Enter");
  }

  async clickBookShipment() {
    await this.bookShipmentButton.click();
  }
}
