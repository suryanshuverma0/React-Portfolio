// Shared by the build scripts that read public content from the API.
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const SITE = "https://www.suryanshuverma.com.np";
const API = process.env.STATIC_TEXT_API || "https://portfolio-backend-uy0a.onrender.com/api/v1";
export const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "dist");

// null when the API is asleep, slow or returns an error.
export const fetchData = async (path) => {
  try {
    const response = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(25000) });
    return response.ok ? (await response.json()).data : null;
  } catch {
    return null;
  }
};

export const line = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

export const shorten = (value, max = 220) => {
  const text = line(value);
  return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
};

export const html = (value) =>
  line(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// "<" is escaped so admin text can never close the script tag.
export const jsonForScript = (data) => JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
