import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures/base";
import type { LoginPage } from "../pages/LoginPage";
import { VALID_CREDENTIALS } from "../fixtures/test-data";

// Seeded task due-dates render as human-readable relative text ("Due Jan 15,
// 2026"), which would drift with the calendar and produce false-positive
// diffs on every future run. Freezing the page clock before any navigation
// makes the seeded data (and therefore every screenshot) fully deterministic.
const FROZEN_TIME = new Date("2026-01-15T09:00:00.000Z");

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const MOBILE_VIEWPORT = { width: 390, height: 844 };

async function login(page: Page, loginPage: LoginPage) {
  await loginPage.goto();
  await loginPage.login(VALID_CREDENTIALS.email, VALID_CREDENTIALS.password);
  await page.waitForURL("**/dashboard");
}

test.describe("Visual regression", () => {
  test.beforeEach(async ({ page }) => {
    // setFixedTime only fakes Date/Date.now — unlike clock.install +
    // pauseAt, it leaves real timers running, so the mock login's
    // setTimeout-based delay still fires and login doesn't hang forever.
    await page.clock.setFixedTime(FROZEN_TIME);
    await page.setViewportSize(DESKTOP_VIEWPORT);
  });

  test.describe("Full-page screenshots", () => {
    test("login page", async ({ page, loginPage }) => {
      await loginPage.goto();
      await expect(page).toHaveScreenshot("full-page-login.png", { fullPage: true });
    });

    test("dashboard", async ({ page, loginPage }) => {
      await login(page, loginPage);
      await expect(page).toHaveScreenshot("full-page-dashboard.png", { fullPage: true });
    });

    test("tasks list", async ({ page, loginPage, tasksPage }) => {
      await login(page, loginPage);
      await tasksPage.goto();
      await expect(page).toHaveScreenshot("full-page-tasks.png", { fullPage: true });
    });
  });

  test.describe("Component screenshots", () => {
    test("primary button", async ({ loginPage }) => {
      await loginPage.goto();
      await expect(loginPage.submitButton).toHaveScreenshot("component-button-primary.png");
    });

    test("dashboard stat card", async ({ page, loginPage }) => {
      await login(page, loginPage);
      await expect(page.getByTestId("stat-total-card")).toHaveScreenshot("component-stat-card.png");
    });

    test("task list item", async ({ page, loginPage, tasksPage }) => {
      await login(page, loginPage);
      await tasksPage.goto();
      await expect(tasksPage.taskItems.first()).toHaveScreenshot("component-task-item.png");
    });

    test("create task modal", async ({ page, loginPage, tasksPage }) => {
      await login(page, loginPage);
      await tasksPage.goto();
      await tasksPage.openCreateModal();
      await expect(tasksPage.form.root).toHaveScreenshot("component-task-modal.png");
    });
  });

  test.describe("Theme screenshots", () => {
    test("dashboard — light vs dark", async ({ page, loginPage, dashboardPage }) => {
      await login(page, loginPage);
      await expect(page).toHaveScreenshot("theme-dashboard-light.png", { fullPage: true });

      await dashboardPage.toggleTheme();
      await expect(page).toHaveScreenshot("theme-dashboard-dark.png", { fullPage: true });
    });

    test("login — light vs dark", async ({ page, loginPage }) => {
      await loginPage.goto();
      await expect(page).toHaveScreenshot("theme-login-light.png", { fullPage: true });

      await page.getByTestId("theme-toggle").click();
      await expect(page).toHaveScreenshot("theme-login-dark.png", { fullPage: true });
    });
  });

  test.describe("Mobile/Desktop snapshots", () => {
    test("tasks page — desktop viewport", async ({ page, loginPage, tasksPage }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT);
      await login(page, loginPage);
      await tasksPage.goto();
      await expect(page).toHaveScreenshot("viewport-tasks-desktop.png", { fullPage: true });
    });

    test("tasks page — mobile viewport", async ({ page, loginPage, tasksPage }) => {
      await page.setViewportSize(MOBILE_VIEWPORT);
      await login(page, loginPage);
      await tasksPage.goto();
      await expect(page).toHaveScreenshot("viewport-tasks-mobile.png", { fullPage: true });
    });
  });
});
