import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Container from "../ui/Container";
import SectionTitle from "../ui/SectionTitle";
import { aboutContent } from "../content/aboutContent";
import { getPublicProfile } from "../../services/public.profile.service";
import { getPublicStats } from "../../services/public.stats.service";
import CountUp from "../motion/CountUp";

const EASE = [0.22, 1, 0.36, 1];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, delay, ease: EASE },
});

function About() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileData, statsData] = await Promise.all([
          getPublicProfile(),
          getPublicStats(),
        ]);

        setProfile(profileData);
        setStats(statsData);
      } catch (error) {
        console.error(error);
      }
    };

    loadData();
  }, []);

  const description = profile?.description || aboutContent.description;

  // API stats are tagged by section; the fallback list has no tag.
  const displayStats =
    stats.length > 0
      ? stats.filter((item) => item.section === "about")
      : aboutContent.stats;

  return (
    <section id="about" className="section">
      <Container>
        <SectionTitle index="02" eyebrow="About" title={aboutContent.title} />

        <div className="max-w-3xl">
          {/* STATEMENT */}

          <motion.div {...reveal()}>
            <p className="text-[16px] md:text-[17px] leading-8 text-secondary text-pretty">
              {description}
            </p>
          </motion.div>

        </div>

        {/* STATS */}

        {displayStats.length > 0 && (
          <motion.dl
            {...reveal(0.15)}
            className="
              mt-12
              md:mt-14

              grid
              grid-cols-2
              md:grid-cols-4

              gap-px

              overflow-hidden

              rounded-xl

              border
              border-border

              bg-border
            "
          >
            {displayStats.map((item, index) => (
              <div key={item._id || index} className="flex flex-col bg-background p-5 md:p-6">
                <dt className="text-eyebrow mt-4 order-2">{item.label}</dt>

                <dd
                  className="
                    text-[32px]
                    md:text-[40px]

                    font-semibold

                    leading-none

                    tracking-[-0.06em]

                    tabular-nums

                    order-1
                  "
                >
                  <CountUp value={item.value} />
                </dd>
              </div>
            ))}
          </motion.dl>
        )}
      </Container>
    </section>
  );
}

export default About;
