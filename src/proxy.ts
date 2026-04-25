import type { Context } from "hono";
import { Hono } from "hono";

declare const caches: any;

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
  let response = await caches.default.match(request);
  if (!response) {
    response = await fetch(`https://${c.env.ASSET_HOST}${pathname}`);
    await caches.default.put(request, response.clone());
  }
  return response;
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

  return await fetch(originRequest);
}

export default app;
