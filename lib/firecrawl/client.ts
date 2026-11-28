const API = "https://api.firecrawl.dev/v2";

type ScrapeResult = {
  success: boolean;
  data?: {
    markdown?: string;
    html?: string;
    metadata?: {
      title?: string;
      description?: string;
      statusCode?: number;
      sourceURL?: string;
    };
    links?: string[];
  };
  error?: string;
};

export async function firecrawlScrape(url: string): Promise<ScrapeResult> {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) return { success: false, error: "FIRECRAWL_API_KEY missing" };

  const res = await fetch(`${API}/scrape`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      url,
      formats: ["markdown"],
      onlyMainContent: false,
    }),
  });
  if (!res.ok) {
    return { success: false, error: `Firecrawl ${res.status}: ${await res.text()}` };
  }
  return res.json();
}

/** Sha256 of the canonical payload we want to commit to chain. */
export async function hashPayload(payload: string): Promise<string> {
  const enc = new TextEncoder().encode(payload);
  const buf = enc.buffer.slice(enc.byteOffset, enc.byteOffset + enc.byteLength) as ArrayBuffer;
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
