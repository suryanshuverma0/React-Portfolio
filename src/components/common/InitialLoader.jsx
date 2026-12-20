import PropTypes from "prop-types";
import { motion, AnimatePresence } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

const LINES = ["Full Stack", "Developer"];

/*
  First-paint screen: the name set big and bold, each letter rising out
  of a mask in turn. On exit the letters lift away and the screen dissolves into the hero.
*/
function InitialLoader({ loading }) {
  let letterIndex = 0;

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="initial-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-background px-6"
          role="status"
          aria-label="Loading"
        >
          <div className="flex flex-col items-center">
            {/* NAME */}
            <h1 aria-label={LINES.join(" ")} className="text-center">
              {LINES.map((line) => (
                <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
                  <span className="inline-flex">
                    {line.split("").map((char) => {
                      const i = letterIndex++;
                      return (
                        <motion.span
                          key={`${line}-${i}`}
                          initial={{ y: "110%" }}
                          animate={{ y: "0%" }}
                          exit={{ y: "-110%" }}
                          transition={{ duration: 0.6, delay: i * 0.035, ease: EASE }}
                          className="inline-block text-[clamp(2.75rem,10.5vw,7.75rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-primary"
                        >
                          {char === " " ? "\u00A0" : char}
                        </motion.span>
                      );
                    })}
                  </span>
                </span>
              ))}
            </h1>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

InitialLoader.propTypes = {
  loading: PropTypes.bool,
};

export default InitialLoader;
