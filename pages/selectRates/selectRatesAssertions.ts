import { Page, expect } from "@playwright/test";
import {
  RESULTS_PAGE_URL,
  REVIEW_BOOK_URL_FRAGMENT,
} from "../../test-data/searchData";

export class SelectRatesAssertions {
  constructor(private readonly page: Page) {}

  private get rateCards() {
    return this.page.locator('[data-cy^="cardPosition"]');
  }
  async assertOnResultsPage() {
    await this.page.waitForURL(RESULTS_PAGE_URL);
    await expect(this.page).toHaveURL(RESULTS_PAGE_URL);
  }

  public async assertRatesDisplayed() {
    await expect(this.rateCards.first()).toBeVisible({ timeout: 20000 });
  }

  public async assertCardWithValues(origin: string, destination: string) {
    const cards = this.rateCards;

    const matchingCard = cards
      .filter({
        hasText: origin,
      })
      .filter({
        hasText: destination,
      });

    await expect(matchingCard.first()).toBeVisible();
  }

  public async assertOnReviewAndBookPage() {
    await this.page.waitForURL(REVIEW_BOOK_URL_FRAGMENT);
    await expect(this.page).toHaveURL(REVIEW_BOOK_URL_FRAGMENT);
  }
}
