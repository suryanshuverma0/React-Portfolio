import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, FolderGit2, Star } from "lucide-react";

import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import { getIntegrationsStatus } from "../../../services/public.integrations.service";

/* ========================================
   Difficulty bars stay monochrome: the
   primary ink at three strengths, hardest
   darkest, so the section keeps to the
   site's black-and-white palette.
========================================= */

const DIFFICULTY_OPACITY = {
  Easy: 0.35,
  Medium: 0.65,
  Hard: 1,
};

function CardHeader({ title, href, label }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
      <h3 className="inline-flex items-center gap-2 text-[14px] font-semibold text-primary">
        {title}
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
          Live
        </span>
      </h3>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="inline-flex items-center gap-1 text-[13px] font-medium text-secondary transition-colors hover:text-primary"
      >
        Profile
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="flex flex-col bg-card px-4 py-3">
      <span className="text-[20px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-primary">{value ?? 0}</span>
      <span className="mt-1.5 text-[12px] text-muted">{label}</span>
    </div>
  );
}

const cardMotion = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
});

function GitHubCard({ data }) {
  return (
    <motion.div {...cardMotion()} className="panel flex h-full flex-col overflow-hidden">
      <CardHeader title="GitHub" href={data.profileUrl} label="Open GitHub profile" />

      <div className="grid grid-cols-3 gap-px border-b border-border bg-border">
        <Stat value={data.publicRepos} label="Repositories" />
        <Stat value={data.followers} label="Followers" />
        <Stat value={data.totalStars} label="Stars" />
      </div>

      {data.topRepos?.length > 0 && (
        <ul className="flex-1 divide-y divide-border">
          {data.topRepos.slice(0, 3).map((repo) => (
            <li key={repo.name}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface/70"
              >
                <FolderGit2 size={15} className="shrink-0 text-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-primary">{repo.name}</span>
                {repo.language && <span className="hidden sm:inline text-[12px] text-muted">{repo.language}</span>}
                <span className="inline-flex items-center gap-1 text-[12px] tabular-nums text-muted">
                  <Star size={12} aria-hidden="true" />
                  {repo.stars}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}

function LeetCodeCard({ data }) {
  const breakdown = [
    { label: "Easy", count: data.easySolved || 0 },
    { label: "Medium", count: data.mediumSolved || 0 },
    { label: "Hard", count: data.hardSolved || 0 },
  ];
  const total = data.totalSolved || breakdown.reduce((sum, item) => sum + item.count, 0);

  return (
    <motion.div {...cardMotion(0.06)} className="panel flex h-full flex-col overflow-hidden">
      <CardHeader title="LeetCode" href={data.profileUrl} label="Open LeetCode profile" />

      <div className="grid grid-cols-2 gap-px border-b border-border bg-border">
        <Stat value={total} label="Problems solved" />
        <Stat value={data.ranking ? data.ranking.toLocaleString() : "—"} label="Global rank" />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 px-5 py-5">
        {/* One stacked bar for the split, then the counts */}
        <div className="flex h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
          {breakdown.map((item) =>
            item.count > 0 ? (
              <span
                key={item.label}
                className="h-full bg-primary first:rounded-l-full last:rounded-r-full"
                style={{ width: `${(item.count / Math.max(total, 1)) * 100}%`, opacity: DIFFICULTY_OPACITY[item.label] }}
              />
            ) : null
          )}
        </div>

        <dl className="grid grid-cols-3 gap-3">
          {breakdown.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary" style={{ opacity: DIFFICULTY_OPACITY[item.label] }} aria-hidden="true" />
              <dt className="text-[13px] text-secondary">{item.label}</dt>
              <dd className="ml-auto text-[13px] font-semibold tabular-nums text-primary">{item.count}</dd>
            </div>
          ))}
        </dl>
      </div>
    </motion.div>
  );
}

function CodingActivity() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const data = await getIntegrationsStatus();

        setStatus(data);
      } catch (error) {
        console.error("Failed to load coding activity", error);
      }
    };

    loadStatus();
  }, []);

  // Nothing fetched yet, or both sources failed — nothing real to show,
  // so show nothing rather than placeholder/fake numbers.
  if (!status || (!status.github && !status.leetcode)) {
    return null;
  }

  return (
    <section id="coding-activity" className="section">
      <Container>
        <SectionTitle
          index="08"
          eyebrow="Coding activity"
          title={
            <>
              Live from GitHub <span className="text-accent">and LeetCode.</span>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {status.github && <GitHubCard data={status.github} />}
          {status.leetcode && <LeetCodeCard data={status.leetcode} />}
        </div>
      </Container>
    </section>
  );
}

export default CodingActivity;
