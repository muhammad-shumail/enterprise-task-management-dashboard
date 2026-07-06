import { expect, test } from "../fixtures/base";

const SEEDED_TASK_TITLE = "Review Q3 roadmap";

test.describe("Delete task", () => {
  test.beforeEach(async ({ authenticatedPage, tasksPage }) => {
    void authenticatedPage;
    await tasksPage.goto();
  });

  test("deletes a task after confirming", async ({ tasksPage }) => {
    const before = await tasksPage.taskItems.count();

    await tasksPage.requestDelete(SEEDED_TASK_TITLE);
    await expect(tasksPage.deleteConfirmDialog.root).toBeVisible();
    await expect(tasksPage.deleteConfirmDialog.root).toContainText(SEEDED_TASK_TITLE);

    await tasksPage.deleteConfirmDialog.confirm();

    await expect(tasksPage.deleteConfirmDialog.root).not.toBeVisible();
    await expect(tasksPage.taskRow(SEEDED_TASK_TITLE)).toHaveCount(0);
    await expect(tasksPage.taskItems).toHaveCount(before - 1);
  });

  test("keeps the task when deletion is cancelled", async ({ tasksPage }) => {
    const before = await tasksPage.taskItems.count();

    await tasksPage.requestDelete(SEEDED_TASK_TITLE);
    await tasksPage.deleteConfirmDialog.cancel();

    await expect(tasksPage.deleteConfirmDialog.root).not.toBeVisible();
    await expect(tasksPage.taskRow(SEEDED_TASK_TITLE)).toBeVisible();
    await expect(tasksPage.taskItems).toHaveCount(before);
  });
});
