import { expect, test } from "@playwright/test";

// These use Playwright's `request` fixture (APIRequestContext) rather than a
// browser page — middleware's redirect behavior is an HTTP-layer concern
// (status code + Location header), and asserting it directly here is faster
// and more precise than driving a browser just to observe a redirect.
// route.fulfill/abort/continue demonstrations that need a real page context
// live in network-mocking.spec.ts instead.
test.describe("API — HTTP-level route protection", () => {
  test("GET /login returns 200", async ({ request }) => {
    const response = await request.get("/login");
    expect(response.status()).toBe(200);
  });

  test("GET /dashboard without a session redirects to /login", async ({ request }) => {
    const response = await request.get("/dashboard", { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain("/login");
  });

  test("GET /tasks without a session redirects to /login", async ({ request }) => {
    const response = await request.get("/tasks", { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain("/login");
  });

  test("GET /dashboard with a valid session cookie returns 200", async ({ request }) => {
    const response = await request.get("/dashboard", {
      headers: { Cookie: "tmd_session=demo@taskflow.dev" },
    });
    expect(response.status()).toBe(200);
  });

  test("GET /dashboard with a tampered session cookie redirects to /login", async ({ request }) => {
    const response = await request.get("/dashboard", {
      headers: { Cookie: "tmd_session=not-a-real-session" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain("/login");
  });

  test("an unknown route returns 404", async ({ request }) => {
    const response = await request.get("/this-route-does-not-exist");
    expect(response.status()).toBe(404);
  });
});
