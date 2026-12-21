import { useMemo } from "react";

import { motion } from "framer-motion";

import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";

import { Link, useParams } from "react-router-dom";

import Container from "../components/ui/Container";

import SEO from "../components/common/SEO";

import Navbar from "../components/layout/Navbar";

import Footer from "../components/layout/Footer";

import { useResearch } from "../hooks/useResearch";

import { SITE_NAME, SITE_URL } from "../lib/site";

import { normalisePaper } from "../components/sections/Research/researchUtils";

import {
  ArchitectureDiagram,
  BulletList,
  DetailHeading,
  GasChart,
} from "../components/sections/Research/ResearchParts";

import NotFound from "./NotFound";

const EASE = [0.22, 1, 0.36, 1];

const Block = ({ children }) => (
  <motion.section
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.45, ease: EASE }}
    className="border-t border-border pt-10"
  >
    {children}
  </motion.section>
);

/* Full write-up of one paper: everything the homepage card leaves out. */
function ResearchDetails() {
  const { slug } = useParams();

  const papers = useResearch();

  const found = useMemo(() => papers.find((p) => (p.slug || p.id) === slug), [papers, slug]);

  if (!found) return <NotFound />;

  const paper = normalisePaper(found);

  const links = [
    paper.paperUrl && { href: paper.paperUrl, label: "Read the paper" },
    paper.doiUrl && { href: paper.doiUrl, label: "DOI" },
    paper.githubUrl && { href: paper.githubUrl, label: "Implementation" },
  ].filter(Boolean);

  return (
    <>
    <Navbar />
    <main className="pt-32 md:pt-36 pb-20 md:pb-28">
      <SEO
        title={`${paper.title} | Suryanshu Verma`}
        description={paper.summary?.slice(0, 160) || paper.title}
        keywords={[...paper.technologies, "research", "blockchain"].join(", ")}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ScholarlyArticle",
          headline: paper.title,
          abstract: paper.summary,
          url: `${SITE_URL}/research/${slug}`,
          author: paper.authors.map((a) => ({
            "@type": "Person",
            name: a.name,
            ...(a.name === SITE_NAME && { "@id": `${SITE_URL}/#person`, url: `${SITE_URL}/` }),
          })),
          ...(paper.venue && { publisher: paper.venue }),
        }}
      />

      <Container>
        <div className="mx-auto max-w-4xl">
          <Link
            to="/#research"
            className="inline-flex items-center gap-2 text-[14px] text-secondary transition-colors hover:text-primary"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to research
          </Link>

          {/* HEADER */}
          <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mt-8"
          >
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              {paper.status && (
                <span className="inline-flex items-center h-7 rounded-md bg-primary px-2.5 font-medium text-background">
                  {paper.status}
                </span>
              )}
              {paper.venue && (
                <span className="inline-flex items-center gap-1.5 h-7 rounded-md border border-border px-2.5 text-secondary">
                  <FileText size={13} aria-hidden="true" />
                  {paper.venue}
                  {paper.paperId && <span className="text-muted">· Paper {paper.paperId}</span>}
                </span>
              )}
              {paper.schedule && <span className="text-muted">{paper.schedule}</span>}
            </div>

            <h1 className="mt-6 text-[30px] sm:text-[40px] font-semibold leading-[1.12] tracking-[-0.035em] text-balance">
              {paper.title}
            </h1>

            {paper.authors.length > 0 && (
              <p className="mt-5 text-[15px] text-secondary">
                {paper.authors.map((author, i) => (
                  <span key={author.name}>
                    <span className={author.self ? "font-medium text-primary" : undefined}>{author.name}</span>
                    {i < paper.authors.length - 1 && ", "}
                  </span>
                ))}
              </p>
            )}

            {(links.length > 0 || paper.projectSlug) && (
              <div className="mt-8 flex flex-wrap gap-2">
                {links.map((link, i) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={i === 0 ? "btn btn-primary" : "btn btn-outline"}
                  >
                    {link.label}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ))}
                {paper.projectSlug && (
                  <Link to={`/projects/${paper.projectSlug}`} className="btn btn-outline">
                    See the project
                  </Link>
                )}
              </div>
            )}
          </motion.header>

          <div className="mt-14 flex flex-col gap-12">
            {paper.summary && (
              <Block>
                <DetailHeading>Abstract</DetailHeading>
                <p className="text-body text-pretty">{paper.summary}</p>
              </Block>
            )}

            {paper.highlights.length > 0 && (
              <Block>
                <DetailHeading>Headline results</DetailHeading>
                <div className="flex flex-col gap-6">
                  {paper.highlights.map((group) => (
                    <div key={group.environment}>
                      <p className="mb-3 text-[13px] text-muted">{group.environment}</p>
                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
                        {group.results.map((result) => (
                          <div key={result.label} className="flex flex-col bg-card p-5">
                            <dd className="order-1 text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                              {result.value}
                            </dd>
                            <dt className="order-2 mt-2 text-[13px] leading-snug text-secondary">{result.label}</dt>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
              </Block>
            )}

            {paper.contracts.length > 0 && (
              <Block>
                <DetailHeading note={paper.architectureNote || `${paper.contracts.length} components`}>
                  {paper.architectureTitle || "Architecture"}
                </DetailHeading>
                <ArchitectureDiagram contracts={paper.contracts} />
              </Block>
            )}

            {paper.contributions.length > 0 && (
              <Block>
                <DetailHeading>Contributions</DetailHeading>
                <BulletList items={paper.contributions} numbered />
              </Block>
            )}

            {paper.gas.length > 0 && (
              <Block>
                <DetailHeading note={paper.metricsNote || undefined}>{paper.metricsTitle || "Key measurements"}</DetailHeading>
                <GasChart rows={paper.gas} />
              </Block>
            )}

            {paper.evaluationNotes.length > 0 && (
              <Block>
                <DetailHeading>Evaluation notes</DetailHeading>
                <BulletList items={paper.evaluationNotes} />
              </Block>
            )}

            {paper.limitations.length > 0 && (
              <Block>
                <DetailHeading>Scope &amp; limitations</DetailHeading>
                <BulletList items={paper.limitations} />
              </Block>
            )}

            {paper.technologies.length > 0 && (
              <Block>
                <DetailHeading>Technologies</DetailHeading>
                <ul className="flex flex-wrap gap-2">
                  {paper.technologies.map((tech) => (
                    <li key={tech} className="inline-flex items-center h-8 rounded-md border border-border bg-card px-3 text-[13px] text-secondary">
                      {tech}
                    </li>
                  ))}
                </ul>
              </Block>
            )}
          </div>
        </div>
      </Container>
    </main>
    <Footer />
    </>
  );
}

export default ResearchDetails;
