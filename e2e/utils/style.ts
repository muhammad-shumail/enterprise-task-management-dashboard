import type { Locator } from "@playwright/test";

/**
 * Reads real computed CSS values for a locator. Used to assert against the
 * actual pixel/color values Tailwind classes compile to, rather than a
 * parallel style system that could drift from what's really rendered.
 */
export async function getComputedStyles<T extends string>(
  locator: Locator,
  properties: T[],
): Promise<Record<T, string>> {
  return locator.evaluate((el, props) => {
    const computed = window.getComputedStyle(el);
    return Object.fromEntries(
      props.map((prop) => [prop, computed.getPropertyValue(prop)]),
    ) as Record<T, string>;
  }, properties);
}
