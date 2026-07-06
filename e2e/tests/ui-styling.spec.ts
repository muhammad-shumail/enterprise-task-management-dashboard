import { expect, test } from "../fixtures/base";
import { getComputedStyles } from "../utils/style";

// Values below were captured empirically via getComputedStyle rather than
// assumed from Tailwind's docs, since Tailwind v4's default palette resolves
// to oklch() rather than rgb() at runtime, and browsers report fully-rounded
// corners as a large px number rather than "50%" or "9999px".
const INDIGO_600 = "oklch(0.511 0.262 276.966)";
const INDIGO_300 = "oklch(0.785 0.115 274.713)";
const SLATE_900 = "oklch(0.208 0.042 265.755)";
const SLATE_300 = "oklch(0.869 0.022 252.894)";

test.describe("UI styling verification", () => {
  test.describe("Button (primary, md)", () => {
    test("typography", async ({ loginPage }) => {
      await loginPage.goto();
      const styles = await getComputedStyles(loginPage.submitButton, [
        "font-size",
        "font-weight",
        "line-height",
      ]);
      expect(styles["font-size"]).toBe("14px");
      expect(styles["font-weight"]).toBe("500");
      expect(styles["line-height"]).toBe("20px");
    });

    test("color, radius, and padding", async ({ loginPage }) => {
      await loginPage.goto();
      const styles = await getComputedStyles(loginPage.submitButton, [
        "background-color",
        "border-radius",
        "padding",
      ]);
      expect(styles["background-color"]).toBe(INDIGO_600);
      expect(styles["border-radius"]).toBe("6px");
      expect(styles.padding).toBe("8px 16px");
    });

    test("dimensions stay within the expected range", async ({ loginPage }) => {
      await loginPage.goto();
      const box = await loginPage.submitButton.boundingBox();
      expect(box).not.toBeNull();
      // 8px padding + 8px padding + 20px line-height = 36px, deterministic
      // regardless of font metrics since Tailwind's line-height is a fixed value.
      expect(box!.height).toBe(36);
      expect(box!.width).toBeGreaterThan(0);
    });

    test("disabled state changes background, cursor, and interactivity", async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.fillCredentials("demo@taskflow.dev", "Demo1234");

      await expect(loginPage.submitButton).toBeEnabled();
      await loginPage.submit();

      // The mock login has an artificial ~350ms delay during which the
      // button is disabled — enough of a window to assert against reliably,
      // but not enough to check properties one at a time: the button also has
      // `transition-colors`, so background-color only settles to its final
      // value after the ~150ms transition completes, and checking it via a
      // polling assertion before checking cursor (which changes instantly,
      // no transition) can eat enough of the 350ms window that the button
      // has already re-enabled by the time cursor is read. Checking both
      // concurrently avoids that ordering-dependent race.
      await expect(loginPage.submitButton).toBeDisabled();
      await Promise.all([
        expect(loginPage.submitButton).toHaveCSS("background-color", INDIGO_300),
        expect(loginPage.submitButton).toHaveCSS("cursor", "not-allowed"),
      ]);
    });
  });

  test.describe("Secondary button", () => {
    test("uses a bordered, neutral style distinct from primary", async ({
      authenticatedPage,
      tasksPage,
    }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();

      const styles = await getComputedStyles(tasksPage.form.cancelButton, [
        "background-color",
        "color",
        "border-color",
        "border-width",
      ]);
      expect(styles["background-color"]).toBe("rgb(255, 255, 255)");
      expect(styles.color).toBe(SLATE_900);
      expect(styles["border-color"]).toBe(SLATE_300);
      expect(styles["border-width"]).toBe("1px");
    });
  });

  test.describe("Badges", () => {
    test("status badge is fully rounded with compact padding", async ({
      authenticatedPage,
      tasksPage,
    }) => {
      void authenticatedPage;
      await tasksPage.goto();

      const badge = tasksPage.taskItems.first().locator("span").first();
      const styles = await getComputedStyles(badge, ["border-radius", "font-size", "padding"]);
      // "Fully rounded" (Tailwind's rounded-full) resolves to whatever a
      // browser engine uses to represent "very large" — Chromium reports
      // ~3.4e7px, Firefox ~3.4e38px. Both mean the same thing rendered, so
      // assert magnitude rather than one engine's exact float encoding.
      expect(parseFloat(styles["border-radius"])).toBeGreaterThan(1000);
      expect(styles["font-size"]).toBe("12px");
      expect(styles.padding).toBe("2px 10px");
    });
  });

  test.describe("Modal", () => {
    test("has the expected radius and padding", async ({ authenticatedPage, tasksPage }) => {
      void authenticatedPage;
      await tasksPage.goto();
      await tasksPage.openCreateModal();

      const styles = await getComputedStyles(tasksPage.form.root, ["border-radius", "padding"]);
      expect(styles["border-radius"]).toBe("8px");
      expect(styles.padding).toBe("24px");
    });
  });

  test.describe("Responsive spacing", () => {
    test("main content padding shrinks below the lg breakpoint", async ({
      authenticatedPage,
      dashboardPage,
      page,
    }) => {
      void authenticatedPage;
      const main = page.locator("main");

      await page.setViewportSize({ width: 1280, height: 800 });
      const desktopPadding = await getComputedStyles(main, ["padding-left"]);
      expect(desktopPadding["padding-left"]).toBe("32px");

      await page.setViewportSize({ width: 390, height: 844 });
      const mobilePadding = await getComputedStyles(main, ["padding-left"]);
      expect(mobilePadding["padding-left"]).toBe("16px");

      void dashboardPage;
    });
  });

  test.describe("Visibility", () => {
    test("mobile nav is hidden until the hamburger menu is opened", async ({
      authenticatedPage,
      dashboardPage,
      page,
    }) => {
      void authenticatedPage;
      await page.setViewportSize({ width: 390, height: 844 });

      await expect(dashboardPage.mobileNav).toBeHidden();
      await dashboardPage.openMobileMenu();
      await expect(dashboardPage.mobileNav).toBeVisible();
    });

    test("desktop sidebar is hidden below the lg breakpoint", async ({
      authenticatedPage,
      page,
    }) => {
      void authenticatedPage;
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.getByTestId("nav-dashboard")).toBeHidden();

      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(page.getByTestId("nav-dashboard")).toBeVisible();
    });
  });
});
