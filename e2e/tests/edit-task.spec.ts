import { expect, test } from "../fixtures/base";
import { uniqueTaskTitle } from "../fixtures/test-data";

const SEEDED_TASK_TITLE = "Write onboarding documentation";

test.describe("Edit task", () => {
  test.beforeEach(async ({ authenticatedPage, tasksPage }) => {
    void authenticatedPage;
    await tasksPage.goto();
  });

  test("updates a task's title and status", async ({ tasksPage }) => {
    const updatedTitle = uniqueTaskTitle("Publish onboarding documentation");

    await tasksPage.openEditModal(SEEDED_TASK_TITLE);
    await expect(tasksPage.form.titleInput).toHaveValue(SEEDED_TASK_TITLE);

    await tasksPage.form.fill({ title: updatedTitle, status: "done" });
    await tasksPage.form.submit();

    await expect(tasksPage.form.root).not.toBeVisible();
    await expect(tasksPage.taskRow(updatedTitle)).toBeVisible();
    await expect(tasksPage.taskRow(updatedTitle)).toContainText("Done");
    await expect(tasksPage.taskRow(SEEDED_TASK_TITLE)).toHaveCount(0);
  });

  test("pre-fills the form with the task's existing values", async ({ tasksPage }) => {
    await tasksPage.openEditModal(SEEDED_TASK_TITLE);

    await expect(tasksPage.form.titleInput).toHaveValue(SEEDED_TASK_TITLE);
    await expect(tasksPage.form.prioritySelect).toHaveValue("low");
    await expect(tasksPage.form.statusSelect).toHaveValue("todo");
  });

  test("discards changes when cancelled", async ({ tasksPage }) => {
    await tasksPage.openEditModal(SEEDED_TASK_TITLE);
    await tasksPage.form.fill({ title: uniqueTaskTitle("This should not be saved") });
    await tasksPage.form.cancel();

    await expect(tasksPage.taskRow(SEEDED_TASK_TITLE)).toBeVisible();
  });
});
