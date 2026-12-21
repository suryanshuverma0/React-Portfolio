/*
  Writes public/sitemap.xml before every build (npm "prebuild").

  Sources: the static routes, project slugs from the bundled content file
  plus the API, and published blog posts from the API. The API runs on a
  free host that may be asleep, so every request has a timeout and any
  failure falls back to what's available — this script never fails the
  build.
*/
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { researchContent } from "../src/components/content/researchContent.js";

const SITE = "https://www.suryanshuverma.com.np";
const API = "https://portfolio-backend-uy0a.onrender.com/api/v1";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const fetchJson = async (path) => {
  try {
    const response = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(25000) });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
};

const day = (value) => (value ? new Date(value).toISOString().slice(0, 10) : null);

const escapeXml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const main = async () => {
  const urls = new Map();
  const add = (path, { lastmod, changefreq = "monthly", priority = "0.6" } = {}) => {
    urls.set(path, { lastmod, changefreq, priority });
  };

  add("/", { changefreq: "weekly", priority: "1.0" });
  add("/blog", { changefreq: "weekly", priority: "0.8" });
  add("/privacy", { changefreq: "yearly", priority: "0.2" });

  // Bundled projects — read slugs straight from the source file.
  try {
    const source = await readFile(join(root, "src/components/content/projectsContent.js"), "utf8");
    for (const [, slug] of source.matchAll(/slug:\s*"([^"]+)"/g)) {
      add(`/projects/${slug}`, { priority: slug.includes("pharmaceutical") ? "0.9" : "0.7" });
    }
  } catch {
    // Content file moved — API projects below still apply.
  }

  const [projects, posts, products, research] = await Promise.all([
    fetchJson("/projects/public"),
    fetchJson("/blog/public?limit=100"),
    fetchJson("/products/public"),
    fetchJson("/research/public"),
  ]);

  for (const project of projects?.data || []) {
    if (project.slug) add(`/projects/${project.slug}`, { lastmod: day(project.updatedAt), priority: "0.7" });
  }

  for (const post of posts?.data || []) {
    if (post.slug) {
      add(`/blog/${post.slug}`, {
        lastmod: day(post.updatedAt || post.publishedAt),
        changefreq: "yearly",
        priority: "0.7",
      });
    }
  }

  // The paper's page exists even when the API lists none (built-in copy).
  const papers = research?.data?.length ? research.data : researchContent;
  for (const paper of papers) {
    add(`/research/${paper.slug || paper.id}`, { lastmod: day(paper.updatedAt), priority: "0.9" });
  }

  // Only real changes move lastmod: Google ignores dates that always say "today".
  const newest = (items) => (items || []).map((item) => day(item.updatedAt)).filter(Boolean).sort().pop();
  add("/blog", { lastmod: newest(posts?.data), changefreq: "weekly", priority: "0.8" });
  add("/", { lastmod: newest([...(posts?.data || []), ...(projects?.data || [])]), changefreq: "weekly", priority: "1.0" });

  const body = [...urls]
    .map(
      ([path, meta]) => `  <url>
    <loc>${escapeXml(SITE + path)}</loc>
${meta.lastmod ? `    <lastmod>${meta.lastmod}</lastmod>\n` : ""}    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority}</priority>
  </url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

  await writeFile(join(root, "public/sitemap.xml"), xml);

  await updateLlmsTxt({ products: products?.data, posts: posts?.data });

  console.log(
    `sitemap.xml: ${urls.size} URLs (${posts?.data?.length ?? "no"} posts from API${posts ? "" : " — API unreachable"})`,
  );
};

/*
  llms.txt — the plain-text summary AI assistants read (GEO). The
  hand-written parts stay as they are; the block between the markers is
  rebuilt from the API on every build so products and posts are current.
  If the API is down the previous block is kept.
*/
const START = "<!-- generated:start -->";
const END = "<!-- generated:end -->";
const oneLine = (s = "", max = 220) => String(s).replace(/\s+/g, " ").trim().slice(0, max);

async function updateLlmsTxt({ products, posts }) {
  if (!products && !posts) return;
  const file = join(root, "public/llms.txt");
  let text = await readFile(file, "utf8");
  const lines = [START];
  if (products?.length) {
    lines.push("", "## Products", "");
    for (const p of products) {
      const link = p.url || p.links?.website || p.links?.playStore || p.links?.appStore || `${SITE}/#products`;
      const detail = [oneLine(p.tagline || p.description), p.status && `Status: ${p.status}`, p.kind === "mobile" ? "Mobile app" : "Web product"].filter(Boolean).join(". ");
      lines.push(`- [${oneLine(p.name, 80)}](${link}): ${detail}`);
    }
  }
  if (posts?.length) {
    lines.push("", "## Latest writing", "");
    for (const post of posts.slice(0, 25)) {
      if (!post.slug) continue;
      const excerpt = oneLine(post.excerpt || post.description || "", 180);
      lines.push(`- [${oneLine(String(post.title || "").replace(/^#+\s*/, ""), 120)}](${SITE}/blog/${post.slug})${excerpt ? `: ${excerpt}` : ""}`);
    }
  }
  lines.push("", END);
  const NL = String.fromCharCode(10);
  const block = lines.join(NL);
  if (text.includes(START) && text.includes(END)) {
    text = text.slice(0, text.indexOf(START)) + block + text.slice(text.indexOf(END) + END.length);
  } else {
    const anchor = text.indexOf("## Optional");
    text = anchor >= 0 ? text.slice(0, anchor) + block + NL + NL + text.slice(anchor) : text.trimEnd() + NL + NL + block + NL;
  }
  await writeFile(file, text);
  console.log(`llms.txt: ${products?.length || 0} products, ${Math.min(posts?.length || 0, 25)} posts`);
}

main().catch((error) => {
  console.warn("sitemap generation skipped:", error.message);
});
