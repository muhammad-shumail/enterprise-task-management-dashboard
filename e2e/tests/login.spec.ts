import { expect, test } from "../fixtures/base";
import { INVALID_CREDENTIALS, VALID_CREDENTIALS } from "../fixtures/test-data";

test.describe("Login", () => {
  test("signs in with valid credentials and redirects to the dashboard", async ({
    page,
    loginPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(VALID_CREDENTIALS.email, VALID_CREDENTIALS.password);

    await page.waitForURL("**/dashboard");
    await expect(page.getByTestId("user-name")).toHaveText("Demo");
  });

  test("shows an error for invalid credentials", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(INVALID_CREDENTIALS.email, INVALID_CREDENTIALS.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText("Invalid email or password");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("fills demo credentials via the autofill helper", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.autofillButton.click();

    await expect(loginPage.emailInput).toHaveValue(VALID_CREDENTIALS.email);
    await expect(loginPage.passwordInput).toHaveValue(VALID_CREDENTIALS.password);

    await loginPage.submit();
    await page.waitForURL("**/dashboard");
  });

  test("redirects unauthenticated users away from protected routes", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/tasks");
    await expect(page).toHaveURL(/\/login/);
  });

  test("redirects an already authenticated user away from the login page", async ({
    page,
    loginPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(VALID_CREDENTIALS.email, VALID_CREDENTIALS.password);
    await page.waitForURL("**/dashboard");

    await page.goto("/login");
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
