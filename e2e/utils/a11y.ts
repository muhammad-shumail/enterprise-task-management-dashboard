import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/**
 * Runs an axe-core scan restricted to WCAG 2.0/2.1 A & AA rules (the set most
 * commonly required for compliance) and returns any violations found.
 * Scoping to a `within` selector lets callers scan just an open modal instead
 * of the whole page (axe would otherwise also flag the page underneath it).
 */
export async function runAxeScan(page: Page, within?: string) {
  let builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);

  if (within) {
    builder = builder.include(within);
  }

  const results = await builder.analyze();
  return results.violations;
}

export function formatViolations(violations: Awaited<ReturnType<typeof runAxeScan>>): string {
  return violations
    .map((violation) => {
      const targets = violation.nodes.map((node) => node.target.join(" ")).join(", ");
      return `[${violation.impact}] ${violation.id}: ${violation.help} (${targets})`;
    })
    .join("\n");
}
