import PropTypes from "prop-types";

import { motion } from "framer-motion";

import { useContext } from "react";

import { SectionIndexContext } from "./sectionIndex";

import { useAppearance } from "../../lib/appearance";

/*
  Editorial section header: a hairline rule carrying the section number
  and name, then the heading. `align="center"` keeps the stacked, centred layout for pages
  that still use it.
*/
function SectionTitle({
  index,
  eyebrow,
  title,
  align = "left",
  large = false,
}) {
  const centered = align === "center";

  // On the homepage the number comes from the section's position (so it
  // follows the admin's custom order); elsewhere the `index` prop is used.
  const position = useContext(SectionIndexContext);
  const { effects } = useAppearance();
  const number = effects.sectionNumbers
    ? position
      ? String(position).padStart(2, "0")
      : index
    : null;

  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`mb-10 md:mb-12 ${centered ? "text-center" : ""}`}
    >
      {eyebrow && (
        <div
          className={`
            flex items-center gap-4

            pb-4 mb-6 md:mb-8

            border-b border-border

            ${centered ? "justify-center" : ""}
          `}
        >
          <span className="text-eyebrow text-primary!">
            {number && <span className="text-muted mr-3">{number}</span>}
            {eyebrow}
          </span>

        </div>
      )}

      <div
        className={
          centered
            ? "max-w-3xl mx-auto"
            : "max-w-4xl"
        }
      >
        <h2 className={`${large ? "text-display" : "text-section"} text-balance`}>
          {title}
        </h2>
      </div>
    </motion.header>
  );
}

SectionTitle.propTypes = {
  index: PropTypes.string,
  eyebrow: PropTypes.string,
  title: PropTypes.node.isRequired,
  align: PropTypes.oneOf(["center", "left"]),
  large: PropTypes.bool,
};

export default SectionTitle;
