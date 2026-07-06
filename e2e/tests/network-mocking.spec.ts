import { expect, test } from "../fixtures/base";

// This app has no backend API — it's a client-only, mock-auth demo — so there
// is no application data endpoint to mock. These tests instead target the
// network traffic that genuinely exists (Next.js's own document/navigation
// requests and static assets) to exercise the full Playwright network-mocking
// surface: route.continue() (with an artificial delay), route.fulfill(), and
// route.abort().
//
// Route patterns below match "**/tasks" exactly (not "**/tasks**") — Next's
// per-route JS chunk filenames also contain the substring "tasks" (e.g.
// ".../app/(app)/tasks/page-<hash>.js"), so a trailing wildcard over-matches
// and inflates the request count these tests rely on.
test.describe("Network mocking", () => {
  test("offline: client stays interactive after the initial load", async ({
    authenticatedPage,
    tasksPage,
    context,
  }) => {
    void authenticatedPage;
    await tasksPage.goto();

    await context.setOffline(true);

    // Search/filter are pure client-side state — no network round-trip is
    // required, so the UI should keep working even with no connection.
    await tasksPage.search("onboarding");
    await expect(tasksPage.taskItems).toHaveCount(1);
  });

  test("slow network: a delayed response still eventually resolves", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    await page.route("**/tasks", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });

    const start = Date.now();
    await page.goto("/tasks");
    await page.waitForFunction(() => !document.body.textContent?.includes("Loading tasks"));

    expect(Date.now() - start).toBeGreaterThanOrEqual(1500);
  });

  test("404: navigating to an unknown route returns Next's not-found page", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    const response = await page.goto("/this-route-does-not-exist");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  });

  test("500: a forced server error is surfaced at the HTTP layer", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    await page.route("**/tasks", (route) =>
      route.fulfill({ status: 500, contentType: "text/plain", body: "Internal Server Error" }),
    );

    const response = await page.goto("/tasks");
    expect(response?.status()).toBe(500);
  });

  test("retry: navigation succeeds once the transient failure clears", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    let attempts = 0;
    await page.route("**/tasks", (route) => {
      attempts += 1;
      if (attempts < 3) {
        return route.fulfill({ status: 503, contentType: "text/plain", body: "Unavailable" });
      }
      return route.continue();
    });

    expect((await page.goto("/tasks"))?.status()).toBe(503);
    expect((await page.goto("/tasks"))?.status()).toBe(503);
    expect((await page.goto("/tasks"))?.status()).toBe(200);
    expect(attempts).toBe(3);
  });

  test("empty response body does not throw a client-side error", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    await page.route("**/tasks", (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "" }),
    );

    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/tasks");
    expect(pageErrors).toEqual([]);
  });

  test("abort: a blocked non-critical asset request does not break the page", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    await page.route("**/favicon.ico", (route) => route.abort());

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
