import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ExternalLink } from "lucide-react";

import AdminInput from "../components/form/AdminInput";
import AdminSwitch from "../components/form/AdminSwitch";
import SkeletonCard from "../../components/common/SkeletonCard";

import { getAdsConfig, updateAdsConfig } from "../services/ads.service";
import { PLACEMENTS } from "../../lib/adsense";

const PUBLISHER_ID = /^ca-pub-\d{16}$/;
const SLOT_ID = /^\d{10}$/;

const emptyPlacements = () =>
  Object.fromEntries(Object.keys(PLACEMENTS).map((key) => [key, { enabled: false, slotId: "" }]));

const apiError = (error) =>
  error?.response?.data?.errors?.[0]?.message ||
  error?.response?.data?.message ||
  "Failed to save ads settings";

// Same rules the API enforces, checked first so the reason is shown here.
const validationProblem = ({ enabled, publisherId, placements }) => {
  if (publisherId && !PUBLISHER_ID.test(publisherId)) return "Publisher IDs look like ca-pub- followed by 16 digits";
  if (enabled && !publisherId) return "Add your AdSense publisher ID before turning ads on";

  for (const [key, value] of Object.entries(placements)) {
    const { label } = PLACEMENTS[key];
    if (value.slotId && !SLOT_ID.test(value.slotId)) return `${label}: slot IDs are 10 digits`;
    if (value.enabled && !value.slotId) return `${label}: add the ad unit's slot ID before turning it on`;
  }

  return null;
};

function Ads() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [enabled, setEnabled] = useState(false);
  const [publisherId, setPublisherId] = useState("");
  const [placements, setPlacements] = useState(emptyPlacements);
  const [updatedAt, setUpdatedAt] = useState(null);

  const apply = (config) => {
    setEnabled(Boolean(config.enabled));
    setPublisherId(config.publisherId || "");
    setPlacements({ ...emptyPlacements(), ...config.placements });
    setUpdatedAt(config.updatedAt || null);
  };

  useEffect(() => {
    getAdsConfig()
      .then(apply)
      .catch((error) => toast.error(error?.response?.data?.message || "Failed to load ads settings"))
      .finally(() => setLoading(false));
  }, []);

  const setPlacement = (key, patch) =>
    setPlacements((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const publisherInvalid = publisherId !== "" && !PUBLISHER_ID.test(publisherId.trim());

  const handleSubmit = async () => {
    const payload = {
      enabled,
      publisherId: publisherId.trim(),
      placements: Object.fromEntries(
        Object.entries(placements).map(([key, value]) => [key, { enabled: value.enabled, slotId: value.slotId.trim() }]),
      ),
    };

    const problem = validationProblem(payload);
    if (problem) {
      toast.error(problem);
      return;
    }

    try {
      setSaving(true);

      const saved = await updateAdsConfig(payload);

      apply(saved);
      toast.success("Ads settings saved");
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <SkeletonCard />;
  }

  const pub = publisherId.trim().replace(/^ca-/, "");

  return (
    <div className="w-full space-y-6">
      <div className="card space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-title">Google AdSense</h2>

            <p className="text-small mt-1">
              Master switch. When off, no ad code loads anywhere on the site. Ads only ever show on the
              live domain, never on the dashboard, and never on a browser you have signed in on (so you
              can&apos;t click your own ads).
            </p>
          </div>

          <AdminSwitch checked={enabled} onChange={setEnabled} />
        </div>

        <AdminInput
          label="Publisher ID"
          name="publisherId"
          value={publisherId}
          onChange={(e) => setPublisherId(e.target.value)}
          placeholder="ca-pub-1234567890123456"
          error={publisherInvalid ? "Publisher IDs look like ca-pub- followed by 16 digits" : undefined}
        />

        <p className="text-small">
          AdSense → Account → Account information. Saving it also publishes{" "}
          <a
            href="/ads.txt"
            target="_blank"
            rel="noreferrer"
            className="underline inline-flex items-center gap-1"
          >
            /ads.txt <ExternalLink size={12} />
          </a>
          {pub && PUBLISHER_ID.test(publisherId.trim()) && (
            <>
              {" "}
              as <code className="text-xs">google.com, {pub}, DIRECT, f08c47fec0942fa0</code>
            </>
          )}
          , which AdSense checks while reviewing the site — so save the ID first and leave the switch
          off until AdSense approves suryanshuverma.com.np.
        </p>
      </div>

      <div className="card">
        <h2 className="text-title mb-1">Placements</h2>

        <p className="text-small mb-5">
          Create one <strong>Display ad</strong> unit per placement in AdSense → Ads → By ad unit, and
          paste its <code className="text-xs">data-ad-slot</code> number here. A placement with no ad to
          show collapses, so empty slots never leave gaps.
        </p>

        <div className="divide-y divide-border">
          {Object.entries(PLACEMENTS).map(([key, { label, where }]) => {
            const value = placements[key];
            const slotInvalid = value.slotId !== "" && !SLOT_ID.test(value.slotId.trim());

            return (
              <div key={key} className="py-5 first:pt-0 last:pb-0 grid gap-4 md:grid-cols-[1fr_260px_auto] md:items-end">
                <div>
                  <h3 className="text-label">{label}</h3>
                  <p className="text-small mt-1">{where}</p>
                </div>

                <AdminInput
                  label="Ad slot ID"
                  name={`slot-${key}`}
                  value={value.slotId}
                  onChange={(e) => setPlacement(key, { slotId: e.target.value })}
                  placeholder="1234567890"
                  inputMode="numeric"
                  error={slotInvalid ? "Slot IDs are 10 digits" : undefined}
                />

                <AdminSwitch checked={value.enabled} onChange={(next) => setPlacement(key, { enabled: next })} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p className="text-small">
          {updatedAt ? `Last saved ${new Date(updatedAt).toLocaleString()}` : "Not saved yet"}
        </p>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="h-control px-6 rounded-control bg-primary text-background text-label transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

export default Ads;
