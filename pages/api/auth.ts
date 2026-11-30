import type { NextApiRequest, NextApiResponse } from "next";

// Keep this in Pages Router because Next.js 15 mis-traces App Router handlers with custom extensions.
export default function auth(request: NextApiRequest, response: NextApiResponse) {
  if (request.method === "OPTIONS") {
    response.setHeader("Allow", "GET, HEAD, OPTIONS");
    response.status(204).end();
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.status(405).end();
    return;
  }

  response.setHeader("WWW-Authenticate", 'Basic realm="Secure Area"');
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader("Content-Type", "text/plain; charset=utf-8");
  response.status(401).end(request.method === "HEAD" ? undefined : "Authentication required");
}
