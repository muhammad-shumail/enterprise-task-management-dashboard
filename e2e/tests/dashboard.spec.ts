import { expect, test } from "../fixtures/base";

test.describe("Dashboard", () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    void authenticatedPage;
  });

  test("shows a personalized welcome message", async ({ dashboardPage }) => {
    await expect(dashboardPage.heading).toContainText("Welcome back, Demo");
  });

  test("shows task statistics derived from seed data", async ({ dashboardPage }) => {
    await expect(dashboardPage.statTotal).toHaveText("8");
    await expect(dashboardPage.statTodo).toHaveText("4");
    await expect(dashboardPage.statInProgress).toHaveText("2");
    await expect(dashboardPage.statDone).toHaveText("2");
    await expect(dashboardPage.statOverdue).toHaveText("1");
  });

  test("shows recent activity and links to the tasks page", async ({ page, dashboardPage }) => {
    await expect(page.getByText("Recent activity")).toBeVisible();
    await dashboardPage.viewAllTasksLink.click();
    await expect(page).toHaveURL(/\/tasks/);
  });

  test("toggles dark mode and persists it across reloads", async ({ page, dashboardPage }) => {
    expect(await dashboardPage.isDarkMode()).toBe(false);

    await dashboardPage.toggleTheme();
    expect(await dashboardPage.isDarkMode()).toBe(true);

    await page.reload();
    expect(await dashboardPage.isDarkMode()).toBe(true);
  });

  test("navigates between dashboard and tasks via the sidebar", async ({ page, dashboardPage }) => {
    await dashboardPage.tasksNavLink.click();
    await expect(page).toHaveURL(/\/tasks/);

    await dashboardPage.dashboardNavLink.click();
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
