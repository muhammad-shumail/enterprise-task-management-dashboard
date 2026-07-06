import { expect, test } from "../fixtures/base";

// The app switches from the desktop sidebar to the mobile hamburger nav at
// Tailwind's `lg` breakpoint (1024px) — every viewport below asserts against
// that boundary generically rather than hardcoding per-device expectations,
// so the test stays correct regardless of which exact device widths are used.
const LG_BREAKPOINT = 1024;

const VIEWPORTS = [
  { name: "Desktop (1920x1080)", width: 1920, height: 1080 },
  { name: "Laptop (1366x768)", width: 1366, height: 768 },
  { name: "Tablet (820x1180)", width: 820, height: 1180 },
  { name: "iPhone (390x844)", width: 390, height: 844 },
  { name: "Android (412x915)", width: 412, height: 915 },
  { name: "Android landscape (915x412)", width: 915, height: 412 },
];

test.describe("Responsive layout", () => {
  for (const viewport of VIEWPORTS) {
    test.describe(viewport.name, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      test("renders the expected nav pattern for its width", async ({
        authenticatedPage,
        dashboardPage,
        page,
      }) => {
        void authenticatedPage;
        const isDesktopLayout = viewport.width >= LG_BREAKPOINT;

        if (isDesktopLayout) {
          await expect(dashboardPage.dashboardNavLink).toBeVisible();
          await expect(dashboardPage.mobileMenuButton).toBeHidden();
        } else {
          await expect(dashboardPage.dashboardNavLink).toBeHidden();
          await expect(dashboardPage.mobileMenuButton).toBeVisible();
        }

        const hasHorizontalOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        expect(hasHorizontalOverflow).toBe(false);
      });

      test("tasks page stays usable — search, create button, and list all visible", async ({
        authenticatedPage,
        tasksPage,
      }) => {
        void authenticatedPage;
        await tasksPage.goto();

        await expect(tasksPage.searchInput).toBeVisible();
        await expect(tasksPage.createTaskButton).toBeVisible();
        await expect(tasksPage.taskItems.first()).toBeVisible();
      });
    });
  }
});
