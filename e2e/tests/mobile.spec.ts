import { expect, test } from "../fixtures/base";

test.describe("Mobile view", () => {
  test("logs in successfully on a mobile viewport", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login("demo@taskflow.dev", "Demo1234");

    await page.waitForURL("**/dashboard");
    await expect(page.getByTestId("user-name")).toBeHidden();
    await expect(page.getByTestId("user-menu-button")).toBeVisible();
  });

  test.describe("authenticated", () => {
    test.beforeEach(async ({ authenticatedPage }) => {
      void authenticatedPage;
    });

    test("hides the sidebar and shows the hamburger menu", async ({ page, dashboardPage }) => {
      await expect(dashboardPage.mobileMenuButton).toBeVisible();
      await expect(page.getByTestId("nav-dashboard")).toBeHidden();
    });

    test("opens and closes the mobile navigation drawer", async ({ dashboardPage }) => {
      await dashboardPage.openMobileMenu();

      await expect(dashboardPage.mobileNav).toBeVisible();
      await expect(dashboardPage.mobileNav.getByTestId("nav-tasks")).toBeVisible();

      // Click well to the right of the 256px-wide drawer so the overlay (not the drawer) receives it.
      await dashboardPage.mobileNavOverlay.click({ position: { x: 380, y: 100 } });
      await expect(dashboardPage.mobileNav).toBeHidden();
    });

    test("navigates to tasks through the mobile drawer", async ({ page, dashboardPage }) => {
      await dashboardPage.openMobileMenu();
      await dashboardPage.mobileNav.getByTestId("nav-tasks").click();

      await expect(page).toHaveURL(/\/tasks/);
      await expect(dashboardPage.mobileNav).toBeHidden();
    });

    test("stacks stat cards without horizontal overflow", async ({ page }) => {
      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );
      expect(hasHorizontalOverflow).toBe(false);
    });

    test("creates a task through the mobile modal", async ({ tasksPage }) => {
      await tasksPage.goto();
      await tasksPage.openCreateModal();

      await expect(tasksPage.form.root).toBeVisible();
      await tasksPage.form.fill({ title: "Mobile-created task" });
      await tasksPage.form.submit();

      await expect(tasksPage.form.root).not.toBeVisible();
      await expect(tasksPage.taskRow("Mobile-created task")).toBeVisible();
    });
  });
});
