interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  JWT_SECRET: string;
}

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, service: "bellygram-cloudflare" });
      } catch {
        return json({ ok: false, error: "Database unavailable" }, 503);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json(
        {
          error: "This API route has not been migrated yet",
          migration: "in-progress",
        },
        501,
      );
    }

    return env.ASSETS.fetch(request);
  },
};
