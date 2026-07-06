import { expect, test } from "../fixtures/base";
import { uniqueTaskTitle } from "../fixtures/test-data";
import { getLocalStorageItem } from "../utils/storage";

const AUTH_STORAGE_KEY = "tmd_auth_user";
const TASKS_STORAGE_KEY = "tmd_tasks";
const THEME_STORAGE_KEY = "tmd_theme";
const SESSION_COOKIE_NAME = "tmd_session";

test.describe("Storage", () => {
  test("tasks persist in localStorage across reloads", async ({
    authenticatedPage,
    tasksPage,
    page,
  }) => {
    void authenticatedPage;
    await tasksPage.goto();

    const title = uniqueTaskTitle("Persisted task");
    await tasksPage.openCreateModal();
    await tasksPage.form.fill({ title });
    await tasksPage.form.submit();
    await expect(tasksPage.taskRow(title)).toBeVisible();

    await page.reload();
    await tasksPage.waitForLoaded();
    await expect(tasksPage.taskRow(title)).toBeVisible();

    const raw = await getLocalStorageItem(page, TASKS_STORAGE_KEY);
    expect(raw).not.toBeNull();
    const stored = JSON.parse(raw!);
    expect(stored.some((task: { title: string }) => task.title === title)).toBe(true);
  });

  test("theme preference persists across reload and navigation", async ({
    authenticatedPage,
    dashboardPage,
    page,
  }) => {
    void authenticatedPage;
    await dashboardPage.toggleTheme();
    // ThemeContext stores the raw string via localStorage.setItem, not
    // JSON.stringify'd like the auth/task state — so no quotes here.
    expect(await getLocalStorageItem(page, THEME_STORAGE_KEY)).toBe("dark");

    await page.reload();
    expect(await dashboardPage.isDarkMode()).toBe(true);

    await page.goto("/tasks");
    expect(await dashboardPage.isDarkMode()).toBe(true);
  });

  test("session persists across a reload", async ({ authenticatedPage, page }) => {
    void authenticatedPage;
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByTestId("user-menu-button")).toBeVisible();
  });

  test("logout clears the auth session but keeps tasks", async ({
    authenticatedPage,
    dashboardPage,
    page,
  }) => {
    void authenticatedPage;
    expect(await getLocalStorageItem(page, AUTH_STORAGE_KEY)).not.toBeNull();
    const tasksBefore = await getLocalStorageItem(page, TASKS_STORAGE_KEY);

    await dashboardPage.logout();

    expect(await getLocalStorageItem(page, AUTH_STORAGE_KEY)).toBeNull();
    const cookies = await page.context().cookies();
    expect(cookies.find((cookie) => cookie.name === SESSION_COOKIE_NAME)).toBeUndefined();

    // Tasks are intentionally scoped to the device, not the session — logging
    // out shouldn't discard the user's work.
    expect(await getLocalStorageItem(page, TASKS_STORAGE_KEY)).toBe(tasksBefore);
  });
});
