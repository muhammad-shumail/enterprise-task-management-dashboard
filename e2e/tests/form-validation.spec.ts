import { expect, test } from "../fixtures/base";

test.describe("Form validation", () => {
  test.describe("Login form", () => {
    test("requires both email and password", async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.submit();

      await expect(loginPage.page.getByText("Email is required.")).toBeVisible();
      await expect(loginPage.page.getByText("Password is required.")).toBeVisible();
    });

    test("rejects a malformed email address", async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.fillCredentials("not-an-email", "somepassword");
      await loginPage.submit();

      await expect(loginPage.page.getByText("Enter a valid email address.")).toBeVisible();
    });

    test("rejects a password shorter than 6 characters", async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.fillCredentials("demo@taskflow.dev", "123");
      await loginPage.submit();

      await expect(
        loginPage.page.getByText("Password must be at least 6 characters."),
      ).toBeVisible();
    });
  });

  test.describe("Task form", () => {
    test.beforeEach(async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();
    });

    test("requires a title", async ({ tasksPage }) => {
      await tasksPage.form.submit();

      await expect(tasksPage.form.errorFor("title")).toHaveText("Title is required.");
      await expect(tasksPage.form.root).toBeVisible();
    });

    test("rejects a title shorter than 3 characters", async ({ tasksPage }) => {
      await tasksPage.form.fill({ title: "ab" });
      await tasksPage.form.submit();

      await expect(tasksPage.form.errorFor("title")).toHaveText(
        "Title must be at least 3 characters.",
      );
    });

    test("does not submit while validation errors are present", async ({ tasksPage }) => {
      const before = await tasksPage.taskItems.count();

      await tasksPage.form.submit();

      await expect(tasksPage.form.root).toBeVisible();
      await tasksPage.form.cancel();
      await expect(tasksPage.taskItems).toHaveCount(before);
    });
  });
});
