import type { Locator, Page } from "@playwright/test";

export interface TaskFormValues {
  title?: string;
  description?: string;
  status?: "todo" | "in-progress" | "done";
  priority?: "low" | "medium" | "high";
  dueDate?: string;
}

export class TaskFormModal {
  readonly page: Page;
  readonly root: Locator;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly statusSelect: Locator;
  readonly prioritySelect: Locator;
  readonly dueDateInput: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.getByTestId("modal");
    this.titleInput = page.getByTestId("task-title-input");
    this.descriptionInput = page.getByTestId("task-description-input");
    this.statusSelect = page.getByTestId("task-status-select");
    this.prioritySelect = page.getByTestId("task-priority-select");
    this.dueDateInput = page.getByTestId("task-due-date-input");
    this.submitButton = page.getByTestId("task-form-submit");
    this.cancelButton = page.getByTestId("task-form-cancel");
    this.closeButton = page.getByTestId("modal-close");
  }

  errorFor(field: "title" | "description"): Locator {
    const input = field === "title" ? this.titleInput : this.descriptionInput;
    return input.locator("xpath=following-sibling::p[@role='alert']");
  }

  async fill(values: TaskFormValues) {
    if (values.title !== undefined) await this.titleInput.fill(values.title);
    if (values.description !== undefined) await this.descriptionInput.fill(values.description);
    if (values.status !== undefined) await this.statusSelect.selectOption(values.status);
    if (values.priority !== undefined) await this.prioritySelect.selectOption(values.priority);
    if (values.dueDate !== undefined) await this.dueDateInput.fill(values.dueDate);
  }

  async submit() {
    await this.submitButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }
}
