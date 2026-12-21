/*
  Gives every public page its own HTML after the build (npm "postbuild").

  Without this, every URL answers with the homepage's title, heading and
  text until JavaScript runs, and search engines treat the pages as
  duplicates. Each page gets a file (dist/blog/<slug>/index.html, …) that
  the host serves before the SPA rewrite; React then takes over as usual.

  dist/spa.html is the neutral shell for every other URL (dashboard,
  sign-in, a post published since the last deploy). vercel.json rewrites
  to it, so a missing shell fails the build. Page content is best effort:
  what the API doesn't return is served by the shell until the next build.
*/
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createServer } from "vite";

import { researchContent } from "../src/components/content/researchContent.js";
import { SITE, dist, fetchData, html, jsonForScript, line, shorten } from "./lib/content.mjs";

const NAME = "Suryanshu Verma";
const PERSON = { "@type": "Person", "@id": `${SITE}/#person`, name: NAME, url: `${SITE}/` };

const absolute = (value) => {
  const url = value?.url || value;
  if (!url) return `${SITE}/og-image.png`;
  return /^https?:\/\//i.test(url) ? url : `${SITE}/${String(url).replace(/^\//, "")}`;
};

const cleanTitle = (value) => line(value).replace(/^#+\s*/, "");
const day = (value) =>
  value ? new Date(value).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) : "";
const markdown = (content) => renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [remarkGfm], components: { h1: "h2" } }, content || ""));
const items = (values) => `<ul>\n${values.map((value) => `<li>${html(value)}</li>`).join("\n")}\n</ul>`;

/* ---------- template ---------- */

// Tags carry data-static-seo so main.jsx removes them once <SEO /> takes over.
const headTags = ({ title, description, path, type = "website", image }) => {
  const url = `${SITE}${path}`;
  const meta = (attr, name, content) => `<meta data-static-seo ${attr}="${name}" content="${html(content)}" />`;
  return [
    `<link data-static-seo rel="canonical" href="${html(url)}" />`,
    meta("name", "description", description),
    meta("name", "author", NAME),
    meta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"),
    meta("property", "og:site_name", NAME),
    meta("property", "og:locale", "en_US"),
    meta("property", "og:type", type),
    meta("property", "og:url", url),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:image", absolute(image)),
    meta("property", "og:image:alt", title),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:site", "@SuryanshuVerma5"),
    meta("name", "twitter:creator", "@SuryanshuVerma5"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", absolute(image)),
  ].join("\n    ");
};

const swap = (text, pattern, replacement, what) => {
  if (!pattern.test(text)) throw new Error(`index.html: ${what} not found`);
  return text.replace(pattern, () => replacement);
};

const withHead = (text, title, tags) =>
  swap(text.replace(/\s*<meta data-static-seo[^>]*>/g, ""), /<title>[\s\S]*?<\/title>/, `<title>${html(title)}</title>\n    ${tags}`, "title");

const makeShell = (home) => {
  let text = withHead(home, NAME, "");
  text = swap(text, /<script type="application\/ld\+json" data-home-only>[\s\S]*?<\/script>/, "", "structured data");
  return swap(text, /<div id="root">[\s\S]*<\/main>\s*<\/div>/, '<div id="root"></div>', "root");
};

const makePage = (shell, page) => {
  const data = page.jsonLd && `<script data-static-seo type="application/ld+json">\n${jsonForScript({ "@context": "https://schema.org", ...page.jsonLd })}\n</script>`;
  const text = withHead(shell, page.title, [headTags(page), data].filter(Boolean).join("\n    "));
  return swap(
    text,
    /<div id="root"><\/div>/,
    `<div id="root">
      <main class="prerender"><div class="prerender-body">
<nav aria-label="Primary"><a href="/">${NAME}</a> · <a href="/#projects">Projects</a> · <a href="/#research">Research</a> · <a href="/blog">Blog</a> · <a href="/#contact">Contact</a> · <a href="/privacy">Privacy</a></nav>
${page.heading ? `<h1>${html(page.heading)}</h1>\n` : ""}${page.body}
      </div></main>
    </div>${page.data ? `\n    <script id="page-data" type="application/json">${JSON.stringify(page.data).replace(/</g, "\\u003c")}</script>` : ""}`,
    "root",
  );
};

// Same shape the services in src/services give the React pages.
const withImageUrls = (item) => {
  const url = (image) => image?.url || image;
  const result = { ...item };
  for (const key of ["coverImage", "thumbnail"]) if (item[key]) result[key] = url(item[key]);
  for (const key of ["gallery", "architectureImages"]) if (item[key]) result[key] = item[key].map(url);
  delete result.user;
  return result;
};

/* ---------- pages (titles and descriptions match the React pages) ---------- */

const postCard = (post) => `<li><a href="/blog/${encodeURIComponent(post.slug)}">${html(cleanTitle(post.title))}</a> — ${html(post.excerpt)}</li>`;

const blogIndex = (posts) => ({
  path: "/blog",
  data: { blog: posts.slice(0, 9).map(withImageUrls) },
  title: `Blog | ${NAME}`,
  heading: "Blog",
  description: "Articles by Suryanshu Verma on backend engineering, databases, security, AI and blockchain, explained in plain language.",
  body: `<ul>\n${posts.map(postCard).join("\n")}\n</ul>`,
  jsonLd: { "@type": "Blog", name: `${NAME} — Blog`, url: `${SITE}/blog`, author: PERSON },
});

const blogPost = (post) => {
  const heading = cleanTitle(post.title);
  const description = post.seoDescription || post.excerpt || heading;
  return {
    path: `/blog/${post.slug}`,
    data: { post: withImageUrls(post) },
    title: `${post.seoTitle || heading} | ${NAME}`,
    heading,
    description,
    type: "article",
    image: post.coverImage,
    body: `<p>By <a href="/">${NAME}</a>${post.publishedAt ? `, ${day(post.publishedAt)}` : ""}</p>\n<article>\n${markdown(post.content)}\n</article>`,
    jsonLd: {
      "@type": "BlogPosting",
      headline: heading,
      description,
      image: absolute(post.coverImage),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt || post.publishedAt,
      keywords: (post.tags || []).join(", "),
      mainEntityOfPage: `${SITE}/blog/${post.slug}`,
      author: PERSON,
      publisher: PERSON,
    },
  };
};

const project = (p) => {
  const lists = [["Features", p.features], ["Challenges", p.challenges], ["What I learned", p.learnings], ["Technologies", p.technologies]];
  const links = [["Source code", p.githubUrl], ["Live demo", p.liveUrl]].filter(([, url]) => url);
  return {
    path: `/projects/${p.slug}`,
    data: { project: withImageUrls(p) },
    title: `${p.title} | ${NAME}`,
    heading: p.title,
    description: shorten(p.description, 160),
    type: "article",
    image: p.thumbnail,
    body: [
      `<p>${html(p.description)}</p>`,
      ...lists.filter(([, values]) => values?.length).map(([name, values]) => `<h2>${name}</h2>\n${items(values)}`),
      links.length && `<p>${links.map(([label, url]) => `<a href="${html(url)}">${label}</a>`).join(" · ")}</p>`,
    ]
      .filter(Boolean)
      .join("\n"),
    jsonLd: {
      "@type": "SoftwareSourceCode",
      name: p.title,
      description: line(p.description),
      image: absolute(p.thumbnail),
      url: `${SITE}/projects/${p.slug}`,
      ...(p.githubUrl && { codeRepository: p.githubUrl }),
      keywords: (p.technologies || []).join(", "),
      author: PERSON,
    },
  };
};

const paper = (p) => {
  const slug = p.slug || p.id;
  const authors = (p.authors || []).map((a) => a.name);
  const lists = [["Contributions", p.contributions], ["Evaluation", p.evaluationNotes], ["Scope and limitations", p.limitations]];
  return {
    path: `/research/${slug}`,
    title: `${p.title} | ${NAME}`,
    heading: p.title,
    description: shorten(p.summary || p.title, 160),
    type: "article",
    body: [
      `<p>${html([p.status, p.venue, p.schedule].filter(Boolean).join(" · "))}</p>`,
      authors.length && `<p>Authors: ${html(authors.join(", "))}</p>`,
      `<p>${html(p.summary)}</p>`,
      ...lists.filter(([, values]) => values?.length).map(([name, values]) => `<h2>${name}</h2>\n${items(values)}`),
      p.githubUrl && `<p><a href="${html(p.githubUrl)}">Implementation</a></p>`,
    ]
      .filter(Boolean)
      .join("\n"),
    jsonLd: {
      "@type": "ScholarlyArticle",
      headline: p.title,
      abstract: line(p.summary),
      url: `${SITE}/research/${slug}`,
      author: authors.map((name) => (name === NAME ? PERSON : { "@type": "Person", name })),
    },
  };
};

// The policy's own text (with its h1), so the page can't drift from the site.
const privacy = async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { default: PrivacyPolicy } = await vite.ssrLoadModule("/src/components/content/PrivacyPolicy.jsx");
    return {
      path: "/privacy",
      title: `Privacy Policy | ${NAME}`,
      description: "How suryanshuverma.com.np collects and uses data, including analytics, cookies and Google AdSense advertising.",
      body: renderToStaticMarkup(createElement(PrivacyPolicy)).replace(/ class="[^"]*"/g, ""),
    };
  } finally {
    await vite.close();
  }
};

/* ---------- build steps ---------- */

// A real file, so Google's ads.txt check never waits on a sleeping API.
// Without it (API down at build time) vercel.json still proxies /ads.txt.
const writeAdsTxt = async () => {
  const id = (await fetchData("/ads/public"))?.publisherId?.replace(/^ca-/, "");
  if (/^pub-\d{16}$/.test(id || "")) await writeFile(join(dist, "ads.txt"), `google.com, ${id}, DIRECT, f08c47fec0942fa0\n`);
};

// The theme script in index.html only runs if vercel.json allows its hash.
const checkInlineScript = async (home) => {
  const script = home.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  const hash = `sha256-${createHash("sha256").update(script || "").digest("base64")}`;
  const config = await readFile(join(dist, "..", "vercel.json"), "utf8");
  if (!config.includes(hash)) throw new Error(`vercel.json: the CSP must allow the inline script in index.html as '${hash}'`);
};

const fetchPosts = async () => {
  const list = (await fetchData("/blog/public?limit=100")) || [];
  const posts = [];
  for (let i = 0; i < list.length; i += 5) {
    posts.push(...(await Promise.all(list.slice(i, i + 5).map((p) => fetchData(`/blog/public/${encodeURIComponent(p.slug)}`)))));
  }
  return { list, posts: posts.filter(Boolean) };
};

const SLUG = /^[a-z0-9][a-z0-9-]*$/i;

const writePages = async (shell) => {
  const [settings, projects, research, { list, posts }] = await Promise.all([
    fetchData("/settings/public"),
    fetchData("/projects/public"),
    fetchData("/research/public"),
    fetchPosts(),
  ]);

  const pages = [
    await privacy(),
    ...(list.length ? [blogIndex(list)] : []),
    ...posts.map(blogPost),
    ...(projects || []).map(project),
    ...(research?.length ? research : researchContent).map(paper),
  ].filter(({ path }) => path.split("/").slice(1).every((part) => SLUG.test(part)));

  for (const page of pages) {
    const folder = join(dist, page.path);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, "index.html"), makePage(shell, page));
  }
  console.log(`prerender: ${pages.length} pages (${posts.length} posts, ${projects?.length || 0} projects)`);
  return { settings, list };
};

// The homepage uses the title and description set in admin → Settings.
const finishHome = async (home, { settings, list }) => {
  const title = settings?.siteTitle || home.match(/<title>([\s\S]*?)<\/title>/)[1].replace(/&amp;/g, "&");
  const description =
    settings?.siteDescription || home.match(/name="description" content="([^"]*)"/)[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  let text = withHead(home, title, headTags({ title, description, path: "/", type: "profile", image: settings?.ogImage }));
  if (list.length) {
    text = swap(
      text,
      /<section id="contact">/,
      `<section id="writing">\n<h2>Latest writing</h2>\n<ul>\n${list.slice(0, 10).map(postCard).join("\n")}\n</ul>\n</section>\n\n          <section id="contact">`,
      "contact section",
    );
  }
  await writeFile(join(dist, "index.html"), text);
};

const home = await readFile(join(dist, "index.html"), "utf8");
await checkInlineScript(home);
const shell = makeShell(home);
await writeFile(join(dist, "spa.html"), shell);

try {
  await writeAdsTxt();
  await finishHome(home, await writePages(shell));
} catch (error) {
  console.warn("prerender skipped:", error.message);
}
