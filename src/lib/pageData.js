/*
  The build puts each page's data in its HTML (scripts/prerender-routes.mjs)
  so a post, project or the blog list shows at once, even while the API is
  waking up. The page still refreshes from the API afterwards.
*/
let cached;

const read = () => {
  if (cached === undefined) {
    try {
      cached = JSON.parse(document.getElementById("page-data")?.textContent || "null");
    } catch {
      cached = null;
    }
  }
  return cached;
};

// The embedded item for this kind of page, if it's the one being shown.
export const pageItem = (kind, slug) => {
  const item = read()?.[kind];
  return item?.slug === slug ? item : null;
};

export const pagePosts = () => read()?.blog || null;
