import { expect, test } from "../fixtures/base";

test.describe("Search tasks", () => {
  test.beforeEach(async ({ authenticatedPage, tasksPage }) => {
    void authenticatedPage;
    await tasksPage.goto();
  });

  test("filters the task list by title", async ({ tasksPage }) => {
    await tasksPage.search("onboarding");

    await expect(tasksPage.taskItems).toHaveCount(1);
    await expect(tasksPage.taskRow("Write onboarding documentation")).toBeVisible();
  });

  test("search is case-insensitive and matches descriptions", async ({ tasksPage }) => {
    await tasksPage.search("WIREFRAMES");

    await expect(tasksPage.taskItems).toHaveCount(1);
    await expect(tasksPage.taskRow("Design dashboard layout")).toBeVisible();
  });

  test("shows an empty state when no tasks match", async ({ tasksPage }) => {
    await tasksPage.search("no such task exists in the system");

    await expect(tasksPage.emptyState).toBeVisible();
    await expect(tasksPage.taskItems).toHaveCount(0);
  });

  test("clearing the search restores the full list", async ({ tasksPage }) => {
    const totalCount = await tasksPage.taskItems.count();

    await tasksPage.search("onboarding");
    await expect(tasksPage.taskItems).toHaveCount(1);

    await tasksPage.search("");
    await expect(tasksPage.taskItems).toHaveCount(totalCount);
  });

  test("combines search with the status filter", async ({ tasksPage }) => {
    await tasksPage.search("a");
    await tasksPage.filterByStatus("done");

    const count = await tasksPage.taskItems.count();
    expect(count).toBeGreaterThan(0);

    const rows = await tasksPage.taskItems.allTextContents();
    for (const row of rows) {
      expect(row).toContain("Done");
    }
  });
});
