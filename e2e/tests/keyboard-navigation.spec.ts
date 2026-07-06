import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures/base";

async function activeTestId(page: Page): Promise<string | null> {
  return page.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? null);
}

test.describe("Keyboard navigation", () => {
  test.describe("Tab order", () => {
    test("login form follows a logical order", async ({ page, loginPage }) => {
      await loginPage.goto();

      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("theme-toggle");

      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("login-email-input");

      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("login-password-input");

      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("login-submit");

      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("fill-demo-credentials");
    });

    test("Shift+Tab walks the login form in reverse", async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.autofillButton.focus();

      await page.keyboard.press("Shift+Tab");
      expect(await activeTestId(page)).toBe("login-submit");

      await page.keyboard.press("Shift+Tab");
      expect(await activeTestId(page)).toBe("login-password-input");

      await page.keyboard.press("Shift+Tab");
      expect(await activeTestId(page)).toBe("login-email-input");
    });

    test("task form follows field order", async ({ authenticatedPage, tasksPage, page }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();
      await tasksPage.form.titleInput.focus();

      const orderUpToDueDate = [
        "task-title-input",
        "task-description-input",
        "task-status-select",
        "task-priority-select",
        "task-due-date-input",
      ];

      for (const testId of orderUpToDueDate.slice(1)) {
        await page.keyboard.press("Tab");
        expect(await activeTestId(page)).toBe(testId);
      }

      // A native <input type="date"> with no value renders empty month/day/
      // year segments, and Chromium consumes one extra Tab press cycling
      // through them before focus actually leaves the control — so we advance
      // past it rather than assuming a fixed number of presses.
      let testId = await activeTestId(page);
      for (let attempts = 0; testId === "task-due-date-input" && attempts < 5; attempts += 1) {
        await page.keyboard.press("Tab");
        testId = await activeTestId(page);
      }

      expect(testId).toBe("task-form-cancel");

      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("task-form-submit");
    });
  });

  test.describe("Keyboard activation", () => {
    test("Enter submits the login form from the password field", async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.fillCredentials("demo@taskflow.dev", "Demo1234");
      await loginPage.passwordInput.press("Enter");

      await page.waitForURL("**/dashboard");
    });

    test("Escape closes an open modal", async ({ authenticatedPage, tasksPage, page }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();
      await expect(tasksPage.form.root).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(tasksPage.form.root).not.toBeVisible();
    });

    test("Enter activates a focused button", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.createTaskButton.focus();
      await tasksPage.createTaskButton.press("Enter");

      await expect(tasksPage.form.root).toBeVisible();
    });
  });

  test.describe("Focus indicators", () => {
    test("keyboard-focused button shows a visible outline", async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.emailInput.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      expect(await activeTestId(page)).toBe("login-submit");

      const outline = await loginPage.submitButton.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return { style: styles.outlineStyle, width: styles.outlineWidth };
      });
      expect(outline.style).not.toBe("none");
      expect(outline.width).not.toBe("0px");
    });

    test("keyboard-focused input shows a visible ring", async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.emailInput.focus();

      const boxShadow = await loginPage.emailInput.evaluate(
        (el) => window.getComputedStyle(el).boxShadow,
      );
      expect(boxShadow).not.toBe("none");
    });
  });
});
