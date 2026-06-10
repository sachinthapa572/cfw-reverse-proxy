import type { Context } from "hono";
import { Hono } from "hono";

type Env = {
  API_HOST: string;
  ASSET_HOST: string;
};

const app = new Hono<{
  Bindings: Env;
}>();

app.all("*", async (c: Context) => {
  const url = new URL(c.req.url);
  const pathname = url.pathname;
  const search = url.search;
  const pathWithParams = pathname + search;

  if (pathname.startsWith("/static/")) {
    return retrieveStatic(c, pathWithParams);
  } else {
    return forwardRequest(c, pathWithParams);
  }
});

async function retrieveStatic(c: Context, pathname: string) {
  const request = c.req.raw;
  try {
    let response = await caches.default.match(request);
    if (!response) {
      response = await fetch(`https://${c.env.ASSET_HOST}${pathname}`);
      if (response.ok) {
        await caches.default.put(request, response.clone());
      }
    }
    return response;
  } catch (error) {
    console.error("Static asset fetch failed:", error);
    return new Response("Bad Gateway: Origin server is unreachable", { status: 502 });
  }
}

async function forwardRequest(c: Context, pathWithSearch: string) {
  const request = c.req.raw;
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const originHeaders = new Headers(request.headers);
  originHeaders.delete("cookie");
  originHeaders.set("X-Forwarded-For", ip);

  const originRequest = new Request(`https://${c.env.API_HOST}${pathWithSearch}`, {
    method: request.method,
    headers: originHeaders,
    body: request.body,
    redirect: request.redirect,
  });

  try {
    return await fetch(originRequest);
  } catch (error) {
    console.error("Proxy fetch failed:", error);
    return new Response("Bad Gateway: Origin server is unreachable", { status: 502 });
  }
}

export default app;
