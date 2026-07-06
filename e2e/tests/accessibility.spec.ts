import { expect, test } from "../fixtures/base";
import { formatViolations, runAxeScan } from "../utils/a11y";

test.describe("Accessibility", () => {
  test.describe("axe-core WCAG scans", () => {
    test("login page has no violations", async ({ loginPage }) => {
      await loginPage.goto();
      const violations = await runAxeScan(loginPage.page);
      expect(violations, formatViolations(violations)).toEqual([]);
    });

    test("dashboard has no violations", async ({ authenticatedPage, dashboardPage }) => {
      void authenticatedPage;
      const violations = await runAxeScan(dashboardPage.page);
      expect(violations, formatViolations(violations)).toEqual([]);
    });

    test("tasks page has no violations", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      const violations = await runAxeScan(tasksPage.page);
      expect(violations, formatViolations(violations)).toEqual([]);
    });

    test("create-task modal has no violations", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();
      const violations = await runAxeScan(tasksPage.page, '[data-testid="modal"]');
      expect(violations, formatViolations(violations)).toEqual([]);
    });

    test("delete-confirmation dialog has no violations", async ({
      authenticatedPage,
      tasksPage,
    }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.requestDelete("Review Q3 roadmap");
      const violations = await runAxeScan(tasksPage.page, '[data-testid="modal"]');
      expect(violations, formatViolations(violations)).toEqual([]);
    });
  });

  test.describe("ARIA roles", () => {
    test("modal exposes dialog role and accessible name", async ({
      authenticatedPage,
      tasksPage,
    }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();

      await expect(tasksPage.form.root).toHaveAttribute("role", "dialog");
      await expect(tasksPage.form.root).toHaveAttribute("aria-modal", "true");
      await expect(tasksPage.form.root).toHaveAttribute("aria-labelledby", "modal-title");
    });

    test("form fields have accessible labels", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();

      // getByLabel resolves via the <label for> association — if it resolves
      // to the same element our POM locator targets, the pairing is correct.
      await expect(tasksPage.page.getByLabel("Title")).toHaveAttribute(
        "data-testid",
        "task-title-input",
      );
      await expect(tasksPage.page.getByLabel("Description")).toHaveAttribute(
        "data-testid",
        "task-description-input",
      );
    });

    test("theme toggle exposes pressed state", async ({ authenticatedPage, dashboardPage }) => {
      void authenticatedPage;
      await expect(dashboardPage.themeToggle).toHaveAttribute("aria-pressed", "false");
      await dashboardPage.toggleTheme();
      await expect(dashboardPage.themeToggle).toHaveAttribute("aria-pressed", "true");
    });
  });

  test.describe("Focus management", () => {
    test("opening a modal moves focus inside it", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();
      await expect(tasksPage.form.root).toBeVisible();

      const isFocusInsideModal = await tasksPage.page.evaluate(() => {
        const modal = document.querySelector('[data-testid="modal"]');
        return Boolean(modal && modal.contains(document.activeElement));
      });
      expect(isFocusInsideModal).toBe(true);
    });

    test("closing a modal restores focus to the trigger", async ({
      authenticatedPage,
      tasksPage,
    }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.createTaskButton.focus();
      await tasksPage.openCreateModal();
      await tasksPage.form.cancel();

      await expect(tasksPage.createTaskButton).toBeFocused();
    });

    test("Tab is trapped within an open modal", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();

      const focusableCount = await tasksPage.page
        .locator('[data-testid="modal"]')
        .locator(
          "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled])",
        )
        .count();

      // Tab through every focusable element in the modal, one more time than
      // there are elements, and confirm focus wrapped back inside the modal
      // instead of escaping to the page behind it.
      for (let i = 0; i < focusableCount + 1; i += 1) {
        await tasksPage.page.keyboard.press("Tab");
      }

      const isFocusInsideModal = await tasksPage.page.evaluate(() => {
        const modal = document.querySelector('[data-testid="modal"]');
        return Boolean(modal && modal.contains(document.activeElement));
      });
      expect(isFocusInsideModal).toBe(true);
    });
  });
});
