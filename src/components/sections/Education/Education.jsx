import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import { aboutContent } from "../../content/aboutContent";
import { getPublicEducations } from "../../../services/public.education.service";

const EASE = [0.22, 1, 0.36, 1];

const yearsOf = (item) => `${item.startYear} — ${item.current || !item.endYear ? "Present" : item.endYear}`;

/* Education as a flat list: years on the left, degree and school on the right. */
function Education() {
  const [educations, setEducations] = useState([]);

  useEffect(() => {
    getPublicEducations()
      .then((data) => setEducations(Array.isArray(data) ? data : []))
      .catch((error) => console.error("Failed to load education", error));
  }, []);

  const items = educations.length > 0 ? educations : aboutContent.education || [];

  // Most recent first.
  const sorted = [...items].sort((a, b) => (Number(b.startYear) || 0) - (Number(a.startYear) || 0));

  if (!sorted.length) return null;

  return (
    <section id="education" className="section">
      <Container>
        <SectionTitle
          eyebrow="Education"
          title={
            <>
              Academic <span className="text-accent">background.</span>
            </>
          }
        />

        <ol className="border-t border-border">
          {sorted.map((item, index) => (
            <motion.li
              key={item._id || index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: index * 0.06, ease: EASE }}
              className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-3 md:gap-10 border-b border-border py-7"
            >
              <p className="font-mono text-[13px] text-muted tabular-nums md:pt-1">{yearsOf(item)}</p>

              <div className="flex gap-4">
                <span aria-hidden="true" className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                  <GraduationCap size={18} />
                </span>

                <div className="min-w-0">
                  <h3 className="text-[17px] font-semibold tracking-[-0.015em] leading-snug text-primary">{item.degree}</h3>
                  <p className="mt-1 text-[15px] text-primary/80">{item.institution}</p>
                  {item.description && <p className="text-body mt-3 max-w-2xl">{item.description}</p>}
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export default Education;
