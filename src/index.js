export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Canonical www -> apex 301 redirect when bound to production domain
    if (url.hostname === "www.squatchart.com") {
      url.hostname = "squatchart.com";
      return Response.redirect(url.toString(), 301);
    }

    const assetResponse = await env.ASSETS.fetch(request);

    // Belt-and-suspenders unlisted protection on /beetle routes + fast edge caching for media
    if (url.pathname === "/beetle" || url.pathname.startsWith("/beetle/")) {
      const headers = new Headers(assetResponse.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      if (url.pathname.startsWith("/beetle/media/")) {
        headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      }
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    // Fast edge caching for holiday pendant media assets
    if (url.pathname.startsWith("/assets/")) {
      const headers = new Headers(assetResponse.headers);
      headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    }

    return assetResponse;
  },
};
