/**
 * article.ts – "Link → carousel": fetch a public article and pull out its
 * title and readable text for the writer.
 *
 * The app runs on a home server, so the fetch is guarded against SSRF: only
 * http(s) on standard ports, and every address the host resolves to must be
 * public (no localhost, LAN, link-local or metadata ranges), re-checked on
 * each redirect.
 */

import { lookup } from "dns/promises";
import net from "net";

export interface Article {
  url: string;
  title: string;
  text: string;
}

const MAX_BYTES = 2_000_000;
const MAX_TEXT = 9_000;

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateIp(v6.slice(7));
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("That doesn't look like a valid link.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http(s) links are supported.");
  if (url.port && url.port !== "80" && url.port !== "443") throw new Error("That link uses an unsupported port.");
  if (url.username || url.password) throw new Error("Links with credentials aren't supported.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal|.*\.lan)$/i.test(host)) throw new Error("That link isn't public.");
  const addrs = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw new Error("Couldn't reach that website.");
  if (addrs.some((a) => isPrivateIp(a.address))) throw new Error("That link isn't public.");
  return url;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&rdquo;|&ldquo;/g, '"')
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

// A tag, skipping over quoted attribute values (which may contain ">")
const TAG_RE = /<(?:"[^"]*"|'[^']*'|[^'">])*>/g;

function stripTags(html: string): string {
  return decodeEntities(html.replace(TAG_RE, " ")).replace(/\s+/g, " ").trim();
}

/** Readable text: headings, paragraphs and list items from the main content. */
export function extractArticle(html: string): { title: string; text: string } {
  const clean = html
    .replace(/<(script|style|noscript|svg|nav|footer|header|aside|form|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const og = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(html)?.[1];
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(clean)?.[1];
  const tt = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  const title = stripTags(og ?? h1 ?? tt ?? "").slice(0, 200);

  const scope =
    /<article[\s\S]*?<\/article>/i.exec(clean)?.[0] ??
    /<main[\s\S]*?<\/main>/i.exec(clean)?.[0] ??
    clean;
  const blocks: string[] = [];
  const re = /<(h[1-4]|p|li|blockquote)\b(?:"[^"]*"|'[^']*'|[^'">])*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(scope))) {
    const t = stripTags(m[2]);
    if (t.length < 25 && !/^h/i.test(m[1])) continue;
    blocks.push(/^h/i.test(m[1]) ? `## ${t}` : t);
  }
  let text = blocks.join("\n");
  if (text.length < 300) text = stripTags(scope);
  return { title, text: text.slice(0, MAX_TEXT) };
}

export async function fetchArticle(raw: string): Promise<Article> {
  let url = await assertPublicUrl(raw.trim());
  for (let hop = 0; hop < 4; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Prompt2PostBot/1.0; +https://prompt2post.app)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } catch {
      clearTimeout(timer);
      throw new Error("Couldn't load that page. Check the link and try again.");
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      clearTimeout(timer);
      url = await assertPublicUrl(new URL(res.headers.get("location")!, url).toString());
      continue;
    }
    if (!res.ok) {
      clearTimeout(timer);
      throw new Error(`That page returned an error (HTTP ${res.status}).`);
    }
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("html") && !type.includes("text/plain")) {
      clearTimeout(timer);
      throw new Error("That link isn't an article page.");
    }
    // Read at most MAX_BYTES
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      while (size < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        size += value.byteLength;
      }
      reader.cancel().catch(() => {});
    }
    clearTimeout(timer);
    const html = Buffer.concat(chunks).toString("utf8");
    const { title, text } = extractArticle(html);
    if (text.length < 200) throw new Error("Couldn't find article text on that page (it may need a login or JavaScript).");
    return { url: url.toString(), title, text };
  }
  throw new Error("That link redirects too many times.");
}

/** Topic text handed to the planner/writer for an article. */
export function articleTopic(a: Article, note: string): string {
  const extra = note.trim() ? `\nUser's instructions: ${note.trim()}\n` : "";
  return `Turn this article into a carousel.${extra}\nARTICLE TITLE: ${a.title}\nARTICLE TEXT:\n${a.text}`;
}
