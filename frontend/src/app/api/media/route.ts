const mediaHosts = new Set([
  "cdn.billaro.in",
  "billaro.in",
  "billaro-images.s3.eu-north-1.amazonaws.com",
]);

const GET = async (request: Request) => {
  const url = new URL(request.url).searchParams.get("url");

  if (!url) {
    return new Response("Media url is required", { status: 400 });
  }

  let target: URL;

  try {
    target = new URL(url);
  } catch {
    return new Response("Media url is invalid", { status: 400 });
  }

  if (!mediaHosts.has(target.hostname)) {
    return new Response("Media host is not allowed", { status: 403 });
  }

  const response = await fetch(target);

  if (!response.ok) {
    return new Response("Media could not be loaded", { status: response.status });
  }

  const mime = (response.headers.get("content-type") || "image/png")
    .split(";")[0]
    .trim();

  return new Response(await response.arrayBuffer(), {
    headers: {
      "Content-Type": mime,
      "Cache-Control": "public, max-age=86400",
    },
  });
};

export { GET };
