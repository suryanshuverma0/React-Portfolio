import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Container from "../ui/Container";
import { heroContent } from "../content/heroContent";
import { useResearch, featuredPaperOf } from "../../hooks/useResearch";
import { iconMap } from "../constants/iconMap";
import { getPublicProfile } from "../../services/public.profile.service";
import { getPublicSettings } from "../../services/public.settings.service";
import { getPublicProjects } from "../../services/public.projects.service";
import { getPublicSkills } from "../../services/public.skill.service";
import { socialsObjectToArray } from "../../lib/socials";
import { firstVisibleAnchor, isSectionVisible, useAppearance } from "../../lib/appearance";

const EASE = [0.22, 1, 0.36, 1];

function Hero() {
  // The hero links into Research, Projects and Contact — keep them pointing
  // at something real when those sections are hidden in admin → Appearance.
  const { sections } = useAppearance();
  const showResearch = isSectionVisible(sections, "research");
  const showProjects = isSectionVisible(sections, "projects");
  const showContact = isSectionVisible(sections, "contact");

  // The announced paper comes from admin → Research (featured first).
  const papers = useResearch();
  const featuredPaper = featuredPaperOf(papers);

  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState(null);
  const [counts, setCounts] = useState({ projects: 0, skills: 0 });

  useEffect(() => {
    getPublicProfile()
      .then(setProfile)
      .catch((error) => console.error("Failed to load profile", error));

    getPublicSettings()
      .then(setSettings)
      .catch((error) => console.error("Failed to load settings", error));

    Promise.allSettled([getPublicProjects(), getPublicSkills()]).then(([projects, skills]) =>
      setCounts({
        projects: projects.status === "fulfilled" ? projects.value.length : 0,
        skills: skills.status === "fulfilled" ? skills.value.length : 0,
      }),
    );
  }, []);

  const data = { ...heroContent, ...(profile || {}) };

  const imageSrc = data.image?.url || data.image || heroContent.image;

  const [firstName, ...rest] = (data.name || heroContent.name).split(" ");
  const lastName = rest.join(" ");

  const settingsSocials = socialsObjectToArray(settings?.socials);
  const socials = settingsSocials.length ? settingsSocials : heroContent.socials;

  const roles = data.roles?.length ? data.roles : heroContent.roles;

  const stats = [
    counts.projects > 0 && { value: `${counts.projects}+`, label: "Projects shipped" },
    papers.length > 0 && { value: String(papers.length), label: papers.length === 1 ? "Research paper" : "Research papers" },
    counts.skills > 0 && { value: `${counts.skills}+`, label: "Technologies" },
  ].filter(Boolean);

  const fadeUp = (delay) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
  });

  const primaryHref = showProjects ? "#projects" : firstVisibleAnchor(sections);

  return (
    <section id="home" className="relative overflow-hidden pt-24 md:pt-28 pb-12 lg:pb-10 lg:min-h-[100svh] lg:flex lg:items-center">
      <Container className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_330px] gap-10 md:gap-10 lg:gap-16 items-center">
          {/* COPY */}
          <div className="min-w-0">
            <motion.div {...fadeUp(0)} className="flex flex-wrap items-center gap-2.5">
              {featuredPaper && showResearch && (
                <a
                  href="#research"
                  className="group inline-flex items-center gap-2 h-8 rounded-full border border-border bg-background/70 pl-1 pr-3 text-[13px] text-secondary backdrop-blur transition-colors hover:text-primary"
                >
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-background">New</span>
                  <span className="truncate">
                    Paper at <span className="font-medium text-primary">{featuredPaper.venue}</span>
                  </span>
                  <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </a>
              )}
            </motion.div>

            <motion.p {...fadeUp(0.06)} className="mt-6 text-[15px] font-medium text-secondary">
              Hi, I&apos;m
            </motion.p>

            <motion.h1
              {...fadeUp(0.1)}
              className="mt-2 font-[family-name:var(--font-heading)] text-[2.75rem] sm:text-[3.5rem] lg:text-[4rem] xl:text-[4.5rem] font-semibold leading-[0.98] tracking-[-0.045em] text-primary"
            >
              {firstName} {lastName && <span className="text-accent">{lastName}</span>}
            </motion.h1>

            <motion.p {...fadeUp(0.16)} className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] sm:text-base font-medium text-primary">
              {roles.slice(0, 3).map((role, i) => (
                <span key={role} className="inline-flex items-center gap-2.5">
                  {i > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted" />}
                  {role}
                </span>
              ))}
            </motion.p>

            <motion.p
              {...fadeUp(0.22)}
              className="mt-4 max-w-xl text-[17px] md:text-lg leading-relaxed text-secondary text-pretty"
            >
              {data.headline}
            </motion.p>

            <motion.div {...fadeUp(0.28)} className="mt-7 flex flex-wrap items-center gap-3">
              <a href={primaryHref} className="btn btn-primary group">
                {showProjects ? "View my work" : "Explore"}
                <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </a>

              {showContact && (
                <a href="#contact" className="btn btn-outline">
                  Get in touch
                </a>
              )}

              {socials.length > 0 && (
                <div className="flex items-center gap-0.5 sm:ml-2">
                  {socials.map((item) => {
                    const Icon = iconMap[item.icon];

                    if (!Icon) return null;

                    return (
                      <a
                        key={item.icon}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.icon}
                        className="h-10 w-10 rounded-lg inline-flex items-center justify-center text-muted transition-colors hover:bg-surface hover:text-primary"
                      >
                        <Icon size={18} />
                      </a>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {stats.length > 0 && (
              <motion.dl {...fadeUp(0.34)} className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-border border-t border-border pt-5">
                {stats.map((stat, i) => (
                  <div key={stat.label} className={i === 0 ? "pr-4" : "px-4"}>
                    <dd className="text-[24px] sm:text-[28px] font-semibold leading-none tracking-[-0.04em] text-primary tabular-nums">
                      {stat.value}
                    </dd>
                    <dt className="mt-2 text-[13px] text-muted">{stat.label}</dt>
                  </div>
                ))}
              </motion.dl>
            )}
          </div>

          {/* PORTRAIT — colour photo in a simple frame */}
          <motion.figure
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
            className="relative order-first md:order-none mx-auto md:mx-0 w-44 sm:w-56 md:w-full"
          >
            {/* Hover: the frame lifts a few pixels and the photo zooms in slightly */}
            <motion.div
              initial="rest"
              animate="rest"
              whileHover="hover"
              variants={{
                rest: { y: 0, boxShadow: "0 30px 70px -35px rgba(0,0,0,0.45)" },
                hover: { y: -6, boxShadow: "0 40px 80px -35px rgba(0,0,0,0.55)" },
              }}
              transition={{ duration: 0.4, ease: EASE }}
              className="rounded-2xl border border-border bg-card p-2"
            >
              <div className="overflow-hidden rounded-xl bg-surface">
                <motion.img
                  src={imageSrc}
                  alt={data.name}
                  variants={{ rest: { scale: 1 }, hover: { scale: 1.04 } }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </motion.div>
          </motion.figure>
        </div>
      </Container>
    </section>
  );
}

export default Hero;
