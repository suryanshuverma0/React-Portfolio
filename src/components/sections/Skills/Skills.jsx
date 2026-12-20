import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

import Container from "../../ui/Container";
import SectionTitle from "../../ui/SectionTitle";
import { skillIcon } from "./skillIcons";
import { skillsContent } from "../../content/skillsContent";
import { getPublicSkills } from "../../../services/public.skill.service";

function Skills() {
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    const loadSkills = async () => {
      try {
        const data = await getPublicSkills();

        setSkills(data);
      } catch (error) {
        console.error("Failed to load skills", error);
      }
    };

    loadSkills();
  }, []);

  const groupedSkills = useMemo(() => {
    if (skills.length === 0) return skillsContent;

    const groups = {};

    skills.forEach((skill) => {
      if (!groups[skill.category]) {
        groups[skill.category] = {
          category: skill.category,
          skills: [],
        };
      }

      groups[skill.category].skills.push(skill);
    });

    return Object.values(groups);
  }, [skills]);

  const visibleSkills = groupedSkills.flatMap((group) => group.skills);
  return (
    <section id="skills" className="section">
      <Container>
        <SectionTitle
          index="05"
          eyebrow="Skills"
          title={
            <>
              Technologies and systems{" "}
              <span className="text-accent">I work with.</span>
            </>
          }
        />

        {/* TILES */}
        <ul className="mx-auto grid max-w-4xl grid-cols-3 min-[420px]:grid-cols-4 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
            {visibleSkills.map((skill, index) => {
              const Icon = skillIcon(skill.name);

              return (
                <motion.li
                  key={skill._id || skill.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.3, delay: Math.min(index, 20) * 0.02, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex w-full sm:w-[92px] flex-col items-center gap-2 rounded-lg border border-border bg-card px-2 pt-3 pb-2.5 text-center transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-[0_10px_24px_-16px_rgba(0,0,0,0.35)]"
                >
                  <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-md bg-surface text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-background">
                    {Icon ? <Icon size={16} /> : <span className="text-[12px] font-semibold">{skill.name.charAt(0)}</span>}
                  </span>
                  <span className="w-full text-[12px] font-medium leading-tight text-primary line-clamp-2 break-words">{skill.name}</span>
                </motion.li>
              );
            })}
        </ul>
      </Container>
    </section>
  );
}

export default Skills;
