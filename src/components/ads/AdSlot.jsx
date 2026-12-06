import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

import { useAuth } from "../../contexts/AuthContext";
import { PLACEMENTS, canShowAds, getPublicAdsConfig, loadAdSenseScript } from "../../lib/adsense";

/*
  One responsive AdSense display unit. Renders nothing unless ads are on
  in admin → Ads, this placement is on with a slot ID, and canShowAds()
  allows this browser. If AdSense has no ad to fill it, the whole block
  (label included) is hidden by the .ad-slot rules in globals.css.
*/
function AdSlot({ placement, className = "" }) {
  const { user } = useAuth();
  const [ad, setAd] = useState(null);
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

  if (!ad) return null;

  return (
    <aside className={`ad-slot ${className}`} aria-label="Advertisement">
      <p className="ad-slot-label">Advertisement</p>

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
