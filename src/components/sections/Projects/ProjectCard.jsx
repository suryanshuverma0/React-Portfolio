import PropTypes from "prop-types";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Link } from "react-router-dom";

import { useReadyImage } from "../Products/productMedia";

const iconLinkClass =
  "h-8 w-8 rounded-md inline-flex items-center justify-center text-muted transition-colors hover:bg-surface hover:text-primary";

/* Compact project card: cover, category, title, two-line summary, stack and links. */
function ProjectCard({ project, index }) {
  const technologies = project.technologies || [];
  const cover = useReadyImage(project.thumbnail || "");
  const href = `/projects/${project.slug}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="panel panel-hover group flex h-full flex-col overflow-hidden"
    >
      {/* COVER */}
      <Link to={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[16/10] overflow-hidden border-b border-border bg-surface">
        {cover ? (
          <img
            src={cover}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 animate-pulse bg-surface" aria-hidden="true" />
        )}
      </Link>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">{project.category}</p>
          {project.featured && (
            <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-background">
              Featured
            </span>
          )}
        </div>

        <h3 className="mt-2 text-[17px] font-semibold leading-snug tracking-[-0.015em] text-primary">
          <Link to={href} className="hover:underline decoration-border-strong underline-offset-4">
            {project.title}
          </Link>
        </h3>

        {project.description && <p className="mt-2 line-clamp-2 text-[14px] leading-6 text-muted">{project.description}</p>}

        {technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {technologies.slice(0, 4).map((tech) => (
              <li key={tech} className="rounded-md border border-border px-2 py-0.5 text-[12px] text-secondary">
                {tech}
              </li>
            ))}
            {technologies.length > 4 && (
              <li className="px-1 py-0.5 text-[12px] text-muted">+{technologies.length - 4}</li>
            )}
          </ul>
        )}

        {/* LINKS */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Link
            to={href}
            aria-label={`Case study: ${project.title}`}
            className="group/cta inline-flex items-center gap-1.5 text-[14px] font-medium text-primary"
          >
            Case study
            <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-200 group-hover/cta:translate-x-0.5" />
          </Link>

          <div className="flex items-center gap-1">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`GitHub: ${project.title}`} className={iconLinkClass}>
                <FaGithub size={16} />
              </a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Live: ${project.title}`} className={iconLinkClass}>
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

ProjectCard.propTypes = {
  project: PropTypes.shape({
    slug: PropTypes.string,
    title: PropTypes.string,
    category: PropTypes.string,
    description: PropTypes.string,
    thumbnail: PropTypes.string,
    technologies: PropTypes.array,
    githubUrl: PropTypes.string,
    liveUrl: PropTypes.string,
    featured: PropTypes.bool,
  }).isRequired,
  index: PropTypes.number.isRequired,
};

export default ProjectCard;
