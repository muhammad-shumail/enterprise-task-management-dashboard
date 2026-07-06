import type { Page } from "@playwright/test";

export async function getLocalStorageItem(page: Page, key: string): Promise<string | null> {
  return page.evaluate((k) => window.localStorage.getItem(k), key);
}

export async function setLocalStorageItem(page: Page, key: string, value: string): Promise<void> {
  await page.evaluate(([k, v]) => window.localStorage.setItem(k, v), [key, value]);
}

export async function removeLocalStorageItem(page: Page, key: string): Promise<void> {
  await page.evaluate((k) => window.localStorage.removeItem(k), key);
}
