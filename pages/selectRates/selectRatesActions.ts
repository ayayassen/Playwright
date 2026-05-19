import { Page } from "@playwright/test";
import { REVIEW_BOOK_URL_FRAGMENT } from "../../test-data/searchData";

export class SelectRatesActions {
  constructor(private readonly page: Page) {}

  private get rateCards() {
    return this.page.locator('[data-cy^="cardPosition"]');
  }

  private get selectButton() {
    return this.page.locator('button:has([data-cy^="selectYourchoiceButton"])').first();
  }

  private get airlineName() {
    return this.page.locator('[data-cy^="airlineName"]').first();
  }

  private firstRateCard() {
    return this.rateCards.first();
  }

  async selectFirstRate() {
    await this.firstRateCard().waitFor({ state: "visible" });
    await this.firstRateCard().click();
    await this.selectButton.waitFor({ state: "visible" });
    await this.selectButton.click();
    await this.page.waitForURL(REVIEW_BOOK_URL_FRAGMENT);
  }

  async getFirstRateDetails(): Promise<{
    price: string;
    carrier: string;
    transitTime: string;
  }> {
    const card = this.firstRateCard();
    await card.waitFor({ state: "visible" });

    const price = (await card.locator('[data-cy$="totalPrice"]').innerText()).trim();
    const transitTime = (await card.locator('[data-cy^="transitTime"]').innerText()).trim();
    const carrier = (await this.airlineName.innerText()).trim();

    return { price, carrier, transitTime };
  }
}
