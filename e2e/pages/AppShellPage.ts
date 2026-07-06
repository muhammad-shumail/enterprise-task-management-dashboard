import type { Locator, Page } from "@playwright/test";

export class AppShellPage {
  readonly page: Page;
  readonly mobileMenuButton: Locator;
  readonly mobileNav: Locator;
  readonly mobileNavOverlay: Locator;
  readonly dashboardNavLink: Locator;
  readonly tasksNavLink: Locator;
  readonly themeToggle: Locator;
  readonly userMenuButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mobileMenuButton = page.getByTestId("mobile-menu-button");
    this.mobileNav = page.getByTestId("mobile-nav");
    this.mobileNavOverlay = page.getByTestId("mobile-nav-overlay");
    this.dashboardNavLink = page.getByTestId("nav-dashboard");
    this.tasksNavLink = page.getByTestId("nav-tasks");
    this.themeToggle = page.getByTestId("theme-toggle");
    this.userMenuButton = page.getByTestId("user-menu-button");
    this.logoutButton = page.getByTestId("logout-button");
  }

  async openMobileMenu() {
    await this.mobileMenuButton.click();
  }

  async toggleTheme() {
    await this.themeToggle.click();
  }

  async isDarkMode(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.classList.contains("dark"));
  }

  async logout() {
    await this.userMenuButton.click();
    await this.logoutButton.click();
  }
}
