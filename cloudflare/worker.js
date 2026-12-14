/**
 * Cloudflare Worker entrypoint for moviehub.stream (netmirror-plus)
 * Routes /api/* and /tmdb/* to the existing serverless API handler and
 * serves static files from web/ via env.ASSETS.
 */
import { handler as apiHandler } from "../netlify/functions/api.js";
import { handleAuthAndVipRoutes } from "./auth.js";

function buildNetlifyEvent(request, url) {
  const queryStringParameters = {};
  for (const [key, value] of url.searchParams.entries()) {
    queryStringParameters[key] = value;
  }

  const headers = {};
  for (const [key, value] of request.headers.entries()) {
    headers[key] = value;
  }

  return {
    path: url.pathname,
    httpMethod: request.method || "GET",
    headers,
    queryStringParameters,
    body: "",
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (
      pathname === "/api" ||
      pathname.startsWith("/api/") ||
      pathname === "/tmdb" ||
      pathname.startsWith("/tmdb/")
    ) {
      try {
        if (
          pathname.startsWith("/api/auth/") ||
          pathname.startsWith("/api/vip/") ||
          pathname.startsWith("/api/payment/") ||
          pathname.startsWith("/api/admin/")
        ) {
          const authRes = await handleAuthAndVipRoutes(request, env, pathname);
          if (authRes) return authRes;
        }
        const event = buildNetlifyEvent(request, url);
        if (request.method !== "GET" && request.method !== "HEAD") {
          event.body = await request.text();
        }

        const result = await apiHandler(event);
        const status = result?.statusCode || 200;
        const headers = new Headers(result?.headers || {});
        const body =
          status === 204 || status === 304 || request.method === "HEAD"
            ? null
            : result?.isBase64Encoded
              ? Uint8Array.from(atob(result.body || ""), (c) => c.charCodeAt(0))
              : (result?.body ?? "");

        return new Response(body, { status, headers });
      } catch (err) {
        console.error(
          JSON.stringify({
            level: "error",
            event: "api_handler_error",
            path: pathname,
            message: err?.message || String(err),
          })
        );
        return new Response(
          JSON.stringify({
            error: "Internal Server Error",
            message: err?.message || "Unexpected API failure",
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      }
    }

    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404 || pathname.includes(".")) {
        return assetRes;
      }
      const indexUrl = new URL("/index.html", url.origin);
      return env.ASSETS.fetch(new Request(indexUrl, request));
    }

    return new Response("Not Found", { status: 404 });
  },
};
