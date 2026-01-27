// app/api/link-preview/route.ts
import { NextResponse } from "next/server";

// Ensure this route is server-only
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  try {
    // Dynamically import cheerio to avoid build-time issues
    const cheerio = await import("cheerio");
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    // Ekstrak metadata
    const metaTags: Record<string, string> = {};
    $("meta").each((_index, element) => {
      const property = $(element).attr("property") || $(element).attr("name");
      const content = $(element).attr("content");
      if (property && content) {
        metaTags[property] = content;
      }
    });

    return NextResponse.json({
      title: $("title").text() || metaTags["og:title"] || metaTags["twitter:title"],
      description:
        metaTags.description || metaTags["og:description"] || metaTags["twitter:description"],
      image: metaTags["og:image"] || metaTags["twitter:image"],
      siteName: metaTags["og:site_name"],
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch URL metadata" }, { status: 500 });
  }
}
