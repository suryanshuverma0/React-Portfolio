export const toNumber = (value) => Number(String(value).replace(/[^\d.]/g, "")) || 0;

// Papers from the admin may leave sections empty — normalise so every
// list is an array and each block only renders when it has content.
const LISTS = ["authors", "highlights", "contracts", "contributions", "gas", "evaluationNotes", "limitations", "technologies"];

export const normalisePaper = (paper) => ({
  ...paper,
  ...Object.fromEntries(LISTS.map((key) => [key, Array.isArray(paper?.[key]) ? paper[key] : []])),
});

// Up to `count` headline results across all environments.
export const topResults = (paper, count = 3) =>
  paper.highlights.flatMap((group) => group.results || []).filter((r) => r.value).slice(0, count);

export const researchPath = (paper) => `/research/${paper.slug || paper.id}`;
