import { expect, test } from "../fixtures/base";
import { uniqueTaskTitle } from "../fixtures/test-data";

test.describe("Create task", () => {
  test.beforeEach(async ({ authenticatedPage, tasksPage }) => {
    void authenticatedPage;
    await tasksPage.goto();
  });

  test("creates a new task and shows it in the list", async ({ tasksPage }) => {
    const title = uniqueTaskTitle("Prepare release notes");

    await tasksPage.openCreateModal();
    await tasksPage.form.fill({
      title,
      description: "Summarize the changes for the upcoming release.",
      status: "in-progress",
      priority: "high",
    });
    await tasksPage.form.submit();

    await expect(tasksPage.form.root).not.toBeVisible();
    await expect(tasksPage.taskRow(title)).toBeVisible();
    await expect(tasksPage.taskRow(title)).toContainText("In Progress");
    await expect(tasksPage.taskRow(title)).toContainText("High");
  });

  test("increases the total task count after creation", async ({ page, tasksPage }) => {
    const title = uniqueTaskTitle("Audit onboarding flow");
    const before = await tasksPage.taskItems.count();

    await tasksPage.openCreateModal();
    await tasksPage.form.fill({ title });
    await tasksPage.form.submit();

    await expect(tasksPage.taskItems).toHaveCount(before + 1);
    await expect(page.getByText(`${before + 1} of ${before + 1} task`)).toBeVisible();
  });

  test("cancels task creation without adding a task", async ({ tasksPage }) => {
    const before = await tasksPage.taskItems.count();

    await tasksPage.openCreateModal();
    await tasksPage.form.fill({ title: uniqueTaskTitle("Should not be created") });
    await tasksPage.form.cancel();

    await expect(tasksPage.form.root).not.toBeVisible();
    await expect(tasksPage.taskItems).toHaveCount(before);
  });

  test("closes the modal via the close icon", async ({ tasksPage }) => {
    await tasksPage.openCreateModal();
    await expect(tasksPage.form.root).toBeVisible();

    await tasksPage.form.closeButton.click();
    await expect(tasksPage.form.root).not.toBeVisible();
  });
});
