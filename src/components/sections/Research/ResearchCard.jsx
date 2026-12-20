import PropTypes from "prop-types";

import { motion } from "framer-motion";

import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";

import { Link } from "react-router-dom";

import { normalisePaper, researchPath, topResults } from "./researchUtils";

/*
  Compact research card for the homepage: status, title, authors, a short
  abstract and three headline numbers. Everything else lives on the
  paper's own page (/research/:slug).
*/
function ResearchCard({ paper: input, index = 0 }) {
  const paper = normalisePaper(input);
  const results = topResults(paper);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="panel panel-hover p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        {paper.status && (
          <span className="inline-flex items-center gap-1.5 h-7 rounded-md bg-primary px-2.5 font-medium text-background">
            {paper.status}
          </span>
        )}
        {paper.venue && (
          <span className="inline-flex items-center gap-1.5 h-7 rounded-md border border-border px-2.5 text-secondary">
            <FileText size={13} aria-hidden="true" />
            {paper.venue}
          </span>
        )}
        {paper.schedule && <span className="text-muted">{paper.schedule}</span>}
      </div>

      <h3 className="mt-5 text-[22px] sm:text-[26px] font-semibold leading-[1.2] tracking-[-0.025em] text-balance">
        <Link to={researchPath(paper)} className="hover:underline decoration-border-strong underline-offset-4">
          {paper.title}
        </Link>
      </h3>

      {paper.authors.length > 0 && (
        <p className="mt-3 text-[14px] text-secondary">
          <span className="sr-only">Authors: </span>
          {paper.authors.map((author, i) => (
            <span key={author.name}>
              <span className={author.self ? "font-medium text-primary" : undefined}>{author.name}</span>
              {i < paper.authors.length - 1 && ", "}
            </span>
          ))}
        </p>
      )}

      {paper.summary && <p className="mt-5 text-body line-clamp-3 text-pretty">{paper.summary}</p>}

      {results.length > 0 && (
        <dl className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
          {results.map((result) => (
            <div key={result.label} className="flex flex-col bg-card p-4">
              <dd className="order-1 text-[22px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{result.value}</dd>
              <dt className="order-2 mt-2 text-[13px] leading-snug text-secondary">{result.label}</dt>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <Link to={researchPath(paper)} className="btn btn-primary">
          Read more
          <ArrowRight size={15} aria-hidden="true" />
        </Link>

        {paper.paperUrl && (
          <a href={paper.paperUrl} target="_blank" rel="noreferrer" className="btn btn-outline">
            Paper
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}

        {paper.githubUrl && (
          <a href={paper.githubUrl} target="_blank" rel="noreferrer" className="btn btn-outline">
            Code
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </motion.article>
  );
}

ResearchCard.propTypes = {
  paper: PropTypes.shape({
    title: PropTypes.string.isRequired,
  }).isRequired,
  index: PropTypes.number,
};

export default ResearchCard;
