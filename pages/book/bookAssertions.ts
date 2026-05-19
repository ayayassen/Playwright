import { Page, expect } from "@playwright/test";
import { REVIEW_BOOK_URL_FRAGMENT } from "../../test-data/searchData";

export class BookAssertions {
  constructor(private readonly page: Page) {}

  private get body() {
    return this.page.locator("body");
  }

  async assertOnReviewAndBookPage() {
    await this.page.waitForURL(REVIEW_BOOK_URL_FRAGMENT);
    await expect(this.page).toHaveURL(REVIEW_BOOK_URL_FRAGMENT);
  }

  async assertShipmentDataPrePopulated(data: {
    origin: string;
    destination: string;
    goodsType: string;
    units: string;
    length: string;
    width: string;
    height: string;
    weight: string;
  }) {
    await expect(this.body).toContainText(data.origin);
    await expect(this.body).toContainText(data.destination);
    await expect(this.body).toContainText(data.goodsType);
    await expect(this.body).toContainText(data.units);
    await expect(this.body).toContainText(`${data.weight} kg`);
  }

  async assertBookingConfirmed() {
    await expect(this.body).toContainText(
      /thank you for your booking/i,
      { timeout: 15000 }
    );
  }

  async assertRateDetails(expected: {
    carrier: string;
    transitTime: string;
  }) {
    await expect(this.body).toContainText(expected.carrier);
    await expect(this.body).toContainText(expected.transitTime);
  }
}
