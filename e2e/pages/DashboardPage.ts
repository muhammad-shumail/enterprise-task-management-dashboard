import type { Locator, Page } from "@playwright/test";
import { AppShellPage } from "./AppShellPage";

export class DashboardPage extends AppShellPage {
  readonly heading: Locator;
  readonly statTotal: Locator;
  readonly statTodo: Locator;
  readonly statInProgress: Locator;
  readonly statDone: Locator;
  readonly statOverdue: Locator;
  readonly viewAllTasksLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", { level: 1 });
    this.statTotal = page.getByTestId("stat-total");
    this.statTodo = page.getByTestId("stat-todo");
    this.statInProgress = page.getByTestId("stat-in-progress");
    this.statDone = page.getByTestId("stat-done");
    this.statOverdue = page.getByTestId("stat-overdue");
    this.viewAllTasksLink = page.getByTestId("view-all-tasks-link");
  }

  async goto() {
    await this.page.goto("/dashboard");
  }
}
