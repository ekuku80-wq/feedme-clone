import { convertPage } from "@/features/url-to-markdown/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    url?: unknown;
  } | null;
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  return Response.json(await convertPage(url));
}
