import { expect, test } from "../fixtures/base";

const SESSION_COOKIE_NAME = "tmd_session";

test.describe("Route protection", () => {
  test("an authenticated user can access both protected routes", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto("/tasks");
    await expect(page).toHaveURL(/\/tasks/);
  });

  test("clearing the session cookie mid-session redirects the next navigation to login", async ({
    authenticatedPage,
    page,
    context,
  }) => {
    void authenticatedPage;
    await expect(page).toHaveURL(/\/dashboard/);

    await context.clearCookies();
    await page.goto("/tasks");

    await expect(page).toHaveURL(/\/login/);
  });

  test("an invalid/tampered cookie value is rejected", async ({ page, context }) => {
    await context.addCookies([
      {
        name: SESSION_COOKIE_NAME,
        value: "not-a-real-session-token",
        url: "http://localhost:3000",
      },
    ]);

    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login/);
  });

  test("a valid session cookie set directly grants access without logging in", async ({
    page,
    context,
  }) => {
    await context.addCookies([
      {
        name: SESSION_COOKIE_NAME,
        value: "demo@taskflow.dev",
        url: "http://localhost:3000",
      },
    ]);

    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("the browser back button does not reveal protected content after logout", async ({
    authenticatedPage,
    page,
    dashboardPage,
  }) => {
    void authenticatedPage;
    await page.goto("/tasks");
    await page.goto("/dashboard");

    await dashboardPage.logout();
    await expect(page).toHaveURL(/\/login/);

    await page.goBack();
    await expect(page).toHaveURL(/\/login/);

    await page.goBack();
    await expect(page).toHaveURL(/\/login/);
  });
});
