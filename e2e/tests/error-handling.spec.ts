import { expect, test } from "../fixtures/base";

const SEED_TASK_TITLES = [
  "Set up project repository",
  "Design dashboard layout",
  "Implement authentication flow",
  "Build task CRUD screens",
  "Add search and filtering",
  "Fix overdue invoice reminder bug",
  "Write onboarding documentation",
  "Review Q3 roadmap",
];

test.describe("Error handling", () => {
  test("deleting every task shows the empty state", async ({ authenticatedPage, tasksPage }) => {
    void authenticatedPage;
    await tasksPage.goto();

    for (const title of SEED_TASK_TITLES) {
      await tasksPage.deleteTask(title);
    }

    await expect(tasksPage.emptyState).toBeVisible();
    await expect(tasksPage.taskItems).toHaveCount(0);
  });

  test("corrupted (unparsable) localStorage data falls back to seed data", async ({
    authenticatedPage,
    tasksPage,
    page,
  }) => {
    void authenticatedPage;
    await page.addInitScript(() => {
      window.localStorage.setItem("tmd_tasks", "{not valid json");
    });

    await tasksPage.goto();

    // readStorage() catches the JSON.parse failure and returns null, so
    // TaskProvider reseeds — no crash, no error boundary.
    await expect(tasksPage.taskItems).toHaveCount(8);
    await expect(page.getByTestId("error-boundary")).not.toBeVisible();
  });

  test("valid JSON with the wrong shape also falls back to seed data", async ({
    authenticatedPage,
    tasksPage,
    page,
  }) => {
    void authenticatedPage;
    await page.addInitScript(() => {
      window.localStorage.setItem("tmd_tasks", JSON.stringify({ unexpected: "shape" }));
    });

    await tasksPage.goto();

    await expect(tasksPage.taskItems).toHaveCount(8);
  });

  test("shows a transient loading state while the client hydrates", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    await page.route("**/_next/static/chunks/**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.continue();
    });

    await page.goto("/tasks", { waitUntil: "commit" });
    await expect(page.getByText("Loading tasks")).toBeVisible();

    await page.waitForFunction(() => !document.body.textContent?.includes("Loading tasks"), {
      timeout: 10_000,
    });
  });

  test("an uncaught rendering error is caught by the route's error boundary", async ({
    authenticatedPage,
    page,
  }) => {
    void authenticatedPage;
    // TaskList's date formatter calls Date.prototype.toLocaleDateString
    // unguarded — faulting it simulates a real, uncaught runtime error
    // without adding a "break the app" hook to production code.
    await page.addInitScript(() => {
      Date.prototype.toLocaleDateString = () => {
        throw new Error("Simulated formatting failure");
      };
    });

    await page.goto("/tasks");

    await expect(page.getByTestId("error-boundary")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();

    // The boundary is scoped to the (app) route group's error.tsx — a
    // different route entirely should still render normally.
    await page.goto("/dashboard");
    await expect(page.getByTestId("error-boundary")).not.toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
