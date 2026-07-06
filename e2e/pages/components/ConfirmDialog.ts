import type { Locator, Page } from "@playwright/test";

export class ConfirmDialog {
  readonly page: Page;
  readonly root: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.getByTestId("modal");
    this.confirmButton = page.getByTestId("confirm-dialog-confirm");
    this.cancelButton = page.getByTestId("confirm-dialog-cancel");
  }

  async confirm() {
    await this.confirmButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }
}
