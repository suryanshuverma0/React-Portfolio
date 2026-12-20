import PropTypes from "prop-types";

import { motion } from "framer-motion";

import { toNumber } from "./researchUtils";

const EASE = [0.22, 1, 0.36, 1];

/* Building blocks for the research details page. */

export function DetailHeading({ children, note }) {
  return (
    <div className="flex items-baseline justify-between gap-4 mb-5">
      <h2 className="text-[15px] font-semibold tracking-tight text-primary">{children}</h2>
      {note && <span className="text-eyebrow">{note}</span>}
    </div>
  );
}

DetailHeading.propTypes = {
  children: PropTypes.node.isRequired,
  note: PropTypes.string,
};

/* Three contracts drawn as a pipeline: authorization → lifecycle → lookup. */
export function ArchitectureDiagram({ contracts }) {
  return (
    <ol className="relative grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-0">
      {contracts.map((contract, index) => (
        <li key={contract.name} className="relative flex md:block">
          <div
            className="
              relative z-[1]

              w-full

              rounded-xl

              border
              border-border

              bg-background

              p-5

              md:mr-6
            "
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-eyebrow">C{index + 1}</span>
                          </div>

            <p className="font-mono text-[14px] font-medium text-primary mb-1.5">
              {contract.name}
              <span className="text-muted">.sol</span>
            </p>

            <p className="text-small">{contract.description}</p>
          </div>

          {/* CONNECTOR */}
          {index < contracts.length - 1 && (
            <span
              aria-hidden="true"
              className="
                hidden
                md:block

                absolute

                top-1/2
                right-0

                h-px
                w-6

                bg-border-strong
              "
            />
          )}
        </li>
      ))}
    </ol>
  );
}

ArchitectureDiagram.propTypes = {
  contracts: PropTypes.array.isRequired,
};

/* Average gas per operation, bars scaled to the most expensive one. */
export function GasChart({ rows }) {
  const max = Math.max(...rows.map((row) => toNumber(row.value)), 1);

  return (
    <dl className="flex flex-col gap-4">
      {rows.map((row, index) => {
        const share = (toNumber(row.value) / max) * 100;

        return (
          <div key={row.label}>
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <dt className="text-small">{row.label}</dt>
              <dd className="font-mono text-[13px] text-primary tabular-nums">
                {row.value}
              </dd>
            </div>

            <div aria-hidden="true" className="h-1.5 rounded-full bg-surface overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-primary"
                style={{ opacity: 1 - index * 0.14 }}
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.max(share, 2)}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: index * 0.08, ease: EASE }}
              />
            </div>
          </div>
        );
      })}
    </dl>
  );
}

GasChart.propTypes = {
  rows: PropTypes.array.isRequired,
};

export function BulletList({ items, numbered = false }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item, index) => (
        <li key={item} className="flex gap-4 text-small">
          <span className="font-mono text-[12px] text-muted pt-0.5 shrink-0 tabular-nums">
            {numbered ? String(index + 1).padStart(2, "0") : "—"}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

BulletList.propTypes = {
  items: PropTypes.array.isRequired,
  numbered: PropTypes.bool,
};

