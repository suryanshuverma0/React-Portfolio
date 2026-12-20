import { AnimatePresence, motion } from "framer-motion";

import { ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";

import { useEffect, useState } from "react";

import Container from "../../ui/Container";

import SectionTitle from "../../ui/SectionTitle";

import { certificatesContent } from "../../content/certificatesContent";

import { getPublicCertificates } from "../../../services/public.certificate.service";

function Certificates() {
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    const loadCertificates = async () => {
      try {
        const data = await getPublicCertificates();

        setCertificates(data);
      } catch (error) {
        console.error("Failed to load certificates", error);
      }
    };

    loadCertificates();
  }, []);

  const displayCertificates =
    certificates.length > 0 ? certificates : certificatesContent;

  const count = displayCertificates.length;
  const [[index, direction], setSlide] = useState([0, 0]);
  const current = displayCertificates[Math.min(index, count - 1)];

  const go = (step) => setSlide(([i]) => [(i + step + count) % count, step]);
  const jump = (target) => setSlide(([i]) => [target, target > i ? 1 : -1]);

  // Keyboard arrows while the slider has focus.
  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  return (
    <section id="certificates" className="section">
      <Container>
        <SectionTitle
          index="07"
          eyebrow="Certificates"
          title={
            <>
              Certifications and{" "}
              <span className="text-accent">learning milestones.</span>
            </>
          }
        />

        {current && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Certificates"
            tabIndex={0}
            onKeyDown={onKeyDown}
            className="outline-none"
          >
            <div className="panel relative overflow-hidden">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.article
                  key={current._id || index}
                  custom={direction}
                  variants={{
                    enter: (d) => ({ opacity: 0, x: d >= 0 ? 40 : -40 }),
                    center: { opacity: 1, x: 0 },
                    exit: (d) => ({ opacity: 0, x: d >= 0 ? -40 : 40 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  drag={count > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1);
                    else if (info.offset.x > 60) go(-1);
                  }}
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${count}`}
                  className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr]"
                >
                  <div className="border-b md:border-b-0 md:border-r border-border bg-surface p-4 sm:p-6">
                    <img
                      src={current.image?.url || current.image}
                      alt={current.title}
                      draggable="false"
                      decoding="async"
                      className="mx-auto aspect-[4/3] w-full max-w-xl rounded-lg border border-border object-contain bg-card select-none"
                    />
                  </div>

                  <div className="flex flex-col justify-center p-6 sm:p-8">
                    <p className="font-mono text-[12px] text-muted tabular-nums">
                      {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                    </p>
                    <p className="mt-5 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                      {current.issuer}
                      {current.year && ` · ${current.year}`}
                    </p>
                    <h3 className="mt-2 text-[20px] font-semibold leading-snug tracking-[-0.02em] text-primary text-balance">
                      {current.title}
                    </h3>

                    {current.verifyUrl && (
                      <a
                        href={current.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Verify ${current.title} (opens in a new tab)`}
                        className="btn btn-outline mt-6 self-start"
                      >
                        <BadgeCheck size={15} aria-hidden="true" />
                        Verify credential
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* CONTROLS */}
            {count > 1 && (
              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  {displayCertificates.map((item, i) => (
                    <button
                      key={item._id || i}
                      type="button"
                      onClick={() => jump(i)}
                      aria-label={`Show certificate ${i + 1}`}
                      aria-current={i === index}
                      className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-6 bg-primary" : "w-1.5 bg-border-strong hover:bg-muted"}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous certificate"
                    className="h-10 w-10 rounded-lg border border-border inline-flex items-center justify-center text-primary transition-colors hover:bg-surface"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next certificate"
                    className="h-10 w-10 rounded-lg border border-border inline-flex items-center justify-center text-primary transition-colors hover:bg-surface"
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}

export default Certificates;
