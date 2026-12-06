import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

import { useAuth } from "../../contexts/AuthContext";
import { PLACEMENTS, canShowAds, getPublicAdsConfig, loadAdSenseScript } from "../../lib/adsense";

/*
  One responsive AdSense display unit. Renders nothing unless ads are on
  in admin → Ads, this placement is on with a slot ID, and canShowAds()
  allows this browser.

  While AdSense is working on the slot, a shimmering placeholder holds its
  place. When an ad arrives the placeholder goes away; when AdSense says it
  has nothing to show (for example while the site is still under review),
  or says nothing at all within FILL_TIMEOUT_MS (an ad blocker), the whole
  block collapses, label included.
*/

const FILL_TIMEOUT_MS = 10000;
function AdSlot({ placement, className = "" }) {
  const { user } = useAuth();
  const [ad, setAd] = useState(null);
  const [fillStatus, setFillStatus] = useState("loading");
  const insRef = useRef(null);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (isAdmin || !canShowAds()) return undefined;

    let cancelled = false;

    getPublicAdsConfig()
      .then((config) => {
        const slotId = config?.enabled ? config.placements?.[placement] : null;
        if (cancelled || !slotId) return;

        loadAdSenseScript(config.publisherId);
        setAd({ publisherId: config.publisherId, slotId });
      })
      .catch((error) => {
        console.error("Failed to load ads config", error);
      });

    return () => {
      cancelled = true;
    };
  }, [placement, isAdmin]);

  // Ask AdSense to fill this <ins> once. StrictMode runs effects twice in
  // development, and AdSense throws if asked to fill the same element
  // again — the status attribute it sets guards against that.
  useEffect(() => {
    const ins = insRef.current;
    if (!ad || !ins || ins.getAttribute("data-adsbygoogle-status")) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense could not fill the ad slot", error);
    }
  }, [ad]);

  // Follow the data-ad-status attribute AdSense sets on the <ins> once it
  // has decided: "filled" or "unfilled".
  useEffect(() => {
    const ins = insRef.current;
    if (!ad || !ins) return undefined;

    const readStatus = () => {
      const status = ins.getAttribute("data-ad-status");
      if (status === "filled" || status === "unfilled") setFillStatus(status);
      return status;
    };

    if (readStatus()) return undefined;

    const observer = new MutationObserver(readStatus);
    observer.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });

    const timer = window.setTimeout(() => {
      if (!ins.getAttribute("data-ad-status")) setFillStatus("unfilled");
    }, FILL_TIMEOUT_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [ad]);

  if (!ad || fillStatus === "unfilled") return null;

  return (
    <aside className={`ad-slot ${className}`} aria-label="Advertisement">
      <p className="ad-slot-label">Advertisement</p>

      {fillStatus === "loading" && <div className="ad-slot-loader" aria-hidden="true" />}

      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ad.publisherId}
        data-ad-slot={ad.slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}

AdSlot.propTypes = {
  placement: PropTypes.oneOf(Object.keys(PLACEMENTS)).isRequired,
  className: PropTypes.string,
};

export default AdSlot;
