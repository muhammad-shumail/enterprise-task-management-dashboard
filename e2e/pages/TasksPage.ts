import type { Locator, Page } from "@playwright/test";
import { AppShellPage } from "./AppShellPage";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { TaskFormModal } from "./components/TaskFormModal";

export class TasksPage extends AppShellPage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly statusFilterSelect: Locator;
  readonly createTaskButton: Locator;
  readonly taskList: Locator;
  readonly taskItems: Locator;
  readonly emptyState: Locator;
  readonly form: TaskFormModal;
  readonly deleteConfirmDialog: ConfirmDialog;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", { level: 1, name: "Tasks" });
    this.searchInput = page.getByTestId("task-search-input");
    this.statusFilterSelect = page.getByTestId("status-filter-select");
    this.createTaskButton = page.getByTestId("create-task-button");
    this.taskList = page.getByTestId("task-list");
    this.taskItems = page.getByTestId("task-item");
    this.emptyState = page.getByTestId("empty-state");
    this.form = new TaskFormModal(page);
    this.deleteConfirmDialog = new ConfirmDialog(page);
  }

  async goto() {
    await this.page.goto("/tasks");
    await this.waitForLoaded();
  }

  async waitForLoaded() {
    await this.page.waitForFunction(() => !document.body.textContent?.includes("Loading tasks"));
  }

  async search(query: string) {
    await this.searchInput.fill(query);
  }

  async filterByStatus(status: "all" | "todo" | "in-progress" | "done") {
    await this.statusFilterSelect.selectOption(status);
  }

  taskRow(title: string): Locator {
    return this.taskItems.filter({
      has: this.page.getByTestId("task-title").getByText(title, { exact: true }),
    });
  }

  async openCreateModal() {
    await this.createTaskButton.click();
  }

  async openEditModal(title: string) {
    await this.taskRow(title).getByTestId("edit-task-button").click();
  }

  async requestDelete(title: string) {
    await this.taskRow(title).getByTestId("delete-task-button").click();
  }

  async deleteTask(title: string) {
    await this.requestDelete(title);
    await this.deleteConfirmDialog.confirm();
  }
}
