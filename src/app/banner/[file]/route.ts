// Only immutable, public dashboard uploads. Never forward a visitor's headers or URL.
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!origin || !/^optimized-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.mp4$/.test(file)) {
    return new Response(null, { status: 404 });
  }

  // Cache the full object across byte-range requests, including Safari's initial probe.
  const source = await fetch(new URL("/storage/v1/object/public/hero-media/hero/" + file, origin), {
    cache: "force-cache", redirect: "error",
  });
  if (!source.ok || source.headers.get("content-type") !== "video/mp4") {
    return new Response(null, { status: source.status === 404 ? 404 : 502 });
  }
  const bytes = await source.arrayBuffer();
  const length = bytes.byteLength;
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Vercel-CDN-Cache-Control": "public, s-maxage=31536000",
  });
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), length - 1) : length - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + length } });
    headers.set("Content-Range", `bytes ${start}-${end}/${length}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(bytes.slice(start, end + 1), { status: 206, headers });
  }
  headers.set("Content-Length", String(length));
  return new Response(bytes, { headers });
}
