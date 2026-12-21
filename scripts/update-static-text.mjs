/*
  Fills the no-JavaScript copy of the site from the API after every build
  (npm "postbuild"), so AI crawlers and link previews read the same facts
  as visitors without anyone editing index.html.

  Only the built files change: dist/index.html and dist/llms.txt. The text
  between <!-- live:NAME:start --> and <!-- live:NAME:end --> is replaced;
  what is committed there is the fallback. A section the API doesn't
  return (host asleep, nothing visible) keeps that fallback, and this
  script never fails the build.
*/
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SITE = "https://www.suryanshuverma.com.np";
const API = process.env.STATIC_TEXT_API || "https://portfolio-backend-uy0a.onrender.com/api/v1";
const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");

const fetchData = async (path) => {
  try {
    const response = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(25000) });
    return response.ok ? (await response.json()).data : null;
  } catch {
    return null;
  }
};

/* ---------- text helpers ---------- */

const line = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

const shorten = (value, max = 220) => {
  const text = line(value);
  return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
};

const html = (value) =>
  line(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Admin text must not be able to open or close a marker, or an HTML tag, in llms.txt.
const md = (value) => line(value).replace(/[<>]/g, "");

const month = (value, style) =>
  value ? new Date(value).toLocaleDateString("en-US", { month: style, year: "numeric", timeZone: "UTC" }) : "";

const period = (job, style = "short") =>
  [month(job.startDate, style), job.isCurrent ? "Present" : month(job.endDate, style)].filter(Boolean).join(" – ");

const sentence = (value) => line(value).replace(/([^.!?…])$/, "$1.");

const skillGroups = (skills) => {
  const groups = new Map();
  for (const { name, category } of skills) {
    const key = category || "Other";
    groups.set(key, [...(groups.get(key) || []), name]);
  }
  return [...groups];
};

const years = (e) => [e.startYear, e.current ? "Present" : e.endYear].filter(Boolean).join(" – ");
const authorsOf = (paper) => (paper.authors || []).map((a) => a.name).join(", ");
const paperFacts = (paper) =>
  [paper.paperId && `Paper ID ${paper.paperId}`, paper.schedule].filter(Boolean).join(", ");
const paperStatus = (paper) => [paper.status, paper.venue].filter(Boolean).join(" · ");

const paperResults = (paper) =>
  (paper.highlights || [])
    .filter((h) => h.results?.length)
    .map((h) => `${line(h.environment)}: ${h.results.map((r) => `${line(r.value)} (${line(r.label)})`).join("; ")}`);

/* ---------- sections: null keeps the committed text ---------- */

const htmlSections = ({ profile, research, experience, education, projects, skills }) => ({
  about: profile?.description && `<p>${html(profile.description)}</p>`,
  research:
    research?.length &&
    research
      .map(
        (p) => `<article>
<h3>${html(p.title)}</h3>
<p><strong>${html(paperStatus(p))}</strong>${paperFacts(p) ? ` (${html(paperFacts(p))})` : ""}. Authors: ${html(authorsOf(p))}.</p>
<p>${html(p.summary)}</p>${
          paperResults(p).length ? `\n<ul>\n${paperResults(p).map((r) => `<li>${html(r)}</li>`).join("\n")}\n</ul>` : ""
        }${p.githubUrl ? `\n<p><a href="${html(p.githubUrl)}">Source code</a></p>` : ""}
</article>`,
      )
      .join("\n"),
  experience:
    experience?.length &&
    experience
      .map(
        (j) =>
          `<p><strong>${html(j.role)}</strong>, ${html([j.company, j.location].filter(Boolean).join(" — "))} (${html(period(j))}). ${html(sentence(j.description))}</p>`,
      )
      .join("\n"),
  education:
    education?.length &&
    `<ul>\n${education.map((e) => `<li>${html(e.degree)}, ${html(e.institution)} (${html(years(e))})</li>`).join("\n")}\n</ul>`,
  projects:
    projects?.length &&
    `<ul>\n${projects
      .map((p) => `<li><a href="/projects/${encodeURIComponent(p.slug)}">${html(p.title)}</a> — ${html(shorten(p.description))}</li>`)
      .join("\n")}\n</ul>`,
  skills:
    skills?.length &&
    `<ul>\n${skillGroups(skills).map(([group, names]) => `<li>${html(group)}: ${html(names.join(", "))}</li>`).join("\n")}\n</ul>`,
});

const llmsSections = ({ research, experience, education, projects, skills }) => ({
  research:
    research?.length &&
    research
      .map((p) => `- [${md(p.title)}](${SITE}/#research): ${md(paperStatus(p))}${paperFacts(p) ? ` (${md(paperFacts(p))})` : ""}. Authors: ${md(authorsOf(p))}. ${md(p.summary)}${paperResults(p).length ? ` Results — ${md(paperResults(p).join(". "))}.` : ""}`)
      .join("\n"),
  projects:
    projects?.length &&
    projects.map((p) => `- [${md(p.title)}](${SITE}/projects/${encodeURIComponent(p.slug)}): ${md(shorten(p.description))}`).join("\n"),
  experience:
    experience?.length &&
    experience
      .map((j) => `- ${md(j.role)}, ${md([j.company, j.location].filter(Boolean).join(" — "))} (${period(j, "long")}). ${md(sentence(j.description))}`)
      .join("\n"),
  education: education?.length && education.map((e) => `- ${md(e.degree)} — ${md(e.institution)} (${years(e)})`).join("\n"),
  skills: skills?.length && skillGroups(skills).map(([group, names]) => `- ${md(group)}: ${md(names.join(", "))}`).join("\n"),
});

/* ---------- applying ---------- */

const fill = (text, sections, file) => {
  const updated = [];
  for (const [name, content] of Object.entries(sections)) {
    if (!content) continue;
    const start = `<!-- live:${name}:start -->`;
    const end = `<!-- live:${name}:end -->`;
    const from = text.indexOf(start);
    const to = text.indexOf(end);
    if (from < 0 || to < from) {
      console.warn(`${file}: markers for "${name}" not found`);
      continue;
    }
    text = `${text.slice(0, from + start.length)}\n${content}\n${text.slice(to)}`;
    updated.push(name);
  }
  return { text, updated };
};

// Structured data: the paper's status and the "where has he worked" answer.
const fillJsonLd = (text, { research, experience }) =>
  text.replace(/(<script type="application\/ld\+json" data-home-only>)([\s\S]*?)(<\/script>)/, (_, open, json, close) => {
    const data = JSON.parse(json);
    const find = (type) => data["@graph"].find((node) => node["@type"] === type);

    const article = find("ScholarlyArticle");
    const paper = research?.find((p) => p.title === article?.headline);
    if (paper?.status) article.creativeWorkStatus = paper.status;

    const answer = find("FAQPage")?.mainEntity.find((q) => q.name.startsWith("Where has"))?.acceptedAnswer;
    if (answer && experience?.length) {
      answer.text = experience
        .map((j) => `${line(j.role)} at ${line(j.company)}${j.location ? ` (${line(j.location)})` : ""}, ${period(j, "long")}. ${sentence(j.description)}`)
        .join(" ");
    }
    // "<" is escaped so admin text can never close the script tag.
    return `${open}\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n${close}`;
  });

const main = async () => {
  const [profile, research, experience, education, projects, skills] = await Promise.all(
    ["profile", "research", "experience", "education", "projects", "skill"].map((name) => fetchData(`/${name}/public`)),
  );
  const data = { profile: Array.isArray(profile) ? profile[0] : profile, research, experience, education, projects, skills };

  for (const [file, sectionsOf] of [["index.html", htmlSections], ["llms.txt", llmsSections]]) {
    const path = join(dist, file);
    const { text, updated } = fill(await readFile(path, "utf8"), sectionsOf(data), file);
    await writeFile(path, file === "index.html" ? fillJsonLd(text, data) : text);
    console.log(`${file}: ${updated.length ? `updated ${updated.join(", ")}` : "API unreachable, kept committed text"}`);
  }
};

main().catch((error) => {
  console.warn("static text update skipped:", error.message);
});
