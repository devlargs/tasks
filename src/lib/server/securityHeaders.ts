// Response headers every reply from this site carries (middleware.ts). The
// Setup page takes a Notion secret, so no other site may frame it, and a CSP
// is the second line of defence should a script ever slip in.
//
// Pages get their Content-Security-Policy from Astro (`security.csp` in
// astro.config.mjs), which hashes the inline theme script and the island
// scripts it renders. Anything else (API replies, refusals, redirects) gets
// FALLBACK_CSP, which allows nothing to load and nothing to frame it.
// Static files skip middleware on Vercel; vercel.json gives them the same
// headers.

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
};

export const FALLBACK_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

/** Adds the security headers, copying the response if its headers are immutable. */
export function withSecurityHeaders(res: Response): Response {
  try {
    apply(res.headers);
    return res;
  } catch {
    const copy = new Response(res.body, res);
    apply(copy.headers);
    return copy;
  }
}

function apply(headers: Headers) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  if (!headers.has("Content-Security-Policy")) headers.set("Content-Security-Policy", FALLBACK_CSP);
}
