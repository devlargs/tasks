import { describe, expect, it, vi } from "vitest";
import type { APIContext, MiddlewareNext } from "astro";

vi.mock("astro:middleware", () => ({ defineMiddleware: (fn: unknown) => fn }));

const { onRequest } = await import("../src/middleware");
const { FALLBACK_CSP, SECURITY_HEADERS, withSecurityHeaders } =
  await import("../src/lib/server/securityHeaders");

function run(method: string, reply: () => Response, origin?: string) {
  const url = new URL("https://tasks.example/api/tasks");
  const headers = origin ? { Origin: origin } : undefined;
  const context = { request: new Request(url, { method, headers }), url } as APIContext;
  const next: MiddlewareNext = async () => reply();
  return onRequest(context, next) as Promise<Response>;
}

function expectSecurityHeaders(res: Response) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    expect(res.headers.get(name)).toBe(value);
  }
  expect(res.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
}

describe("middleware security headers", () => {
  it("adds nosniff, Referrer-Policy, X-Frame-Options and a fallback CSP to API replies", async () => {
    const res = await run("GET", () => Response.json({ ok: true }));
    expectSecurityHeaders(res);
    expect(res.headers.get("Content-Security-Policy")).toBe(FALLBACK_CSP);
  });

  it("keeps the CSP Astro set on a page", async () => {
    const pageCsp = "default-src 'self'; frame-ancestors 'none'; script-src 'self' 'sha256-abc';";
    const res = await run(
      "GET",
      () => new Response("<html></html>", { headers: { "Content-Security-Policy": pageCsp } }),
    );
    expectSecurityHeaders(res);
    expect(res.headers.get("Content-Security-Policy")).toBe(pageCsp);
  });

  it("adds them to a cross-origin refusal", async () => {
    const res = await run("POST", () => new Response("unreachable"), "https://evil.example");
    expect(res.status).toBe(403);
    expectSecurityHeaders(res);
  });

  it("adds them to a response whose headers are immutable", async () => {
    const res = await run("GET", () => Response.redirect("https://tasks.example/", 302));
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("https://tasks.example/");
    expectSecurityHeaders(res);
  });

  it("leaves the original response alone when it can", () => {
    const original = new Response("ok");
    expect(withSecurityHeaders(original)).toBe(original);
  });
});
