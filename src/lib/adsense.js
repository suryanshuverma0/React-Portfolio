import api from "./axios";
import { SITE_URL } from "./site";
import { isOwnerBrowser } from "./ga";

/* ========================================
   GOOGLE ADSENSE

   Configured in admin → Ads (backend module
   /api/v1/ads). Nothing loads until ads are
   switched on there with a publisher ID.

   - Production builds on the real domain
     only: localhost and Vercel preview URLs
     never request ads (AdSense would count
     those as invalid traffic).
   - Never on /dashboard or other admin and
     sign-in pages — only <AdSlot /> renders
     ads, and it is placed on public pages.
   - Never on a browser an admin has signed
     in on, so you can't click your own ads.
   - adsbygoogle.js is loaded once, on idle,
     the first time a slot mounts.
========================================= */

// Kept in step with PLACEMENTS in the backend's ads.constants.js.
export const PLACEMENTS = {
  blogPost: { label: "Blog post", where: "After the article, above the comments" },
  blogList: { label: "Blog list", where: "Below the posts on /blog, above the page numbers" },
  project: { label: "Project page", where: "At the end of each /projects/… page" },
  home: { label: "Homepage", where: "At the bottom of the homepage, above the footer" },
};

const SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./, "");

const CACHE_MS = 60 * 1000;

let cached = null;
let scriptRequested = false;

const isProductionHost = () => {
  const host = window.location.hostname;
  return host === SITE_HOST || host === `www.${SITE_HOST}`;
};

export const canShowAds = () =>
  typeof window !== "undefined" && import.meta.env.PROD && isProductionHost() && !isOwnerBrowser();

// One shared request per minute, like public settings: every slot on a
// page reads the same config.
export const getPublicAdsConfig = () => {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.promise;

  const promise = api.get("/ads/public").then((response) => response.data.data);

  cached = { promise, at: Date.now() };

  promise.catch(() => {
    cached = null;
  });

  return promise;
};

export const loadAdSenseScript = (publisherId) => {
  if (scriptRequested) return;
  scriptRequested = true;

  window.adsbygoogle = window.adsbygoogle || [];

  const inject = () => {
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`;
    document.head.appendChild(script);
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(inject, { timeout: 3000 });
  } else {
    setTimeout(inject, 1500);
  }
};
