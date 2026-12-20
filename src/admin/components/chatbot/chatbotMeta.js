// Provider details for the admin form. Model names are free text: the
// suggestions only fill the dropdown, and "Test" confirms a name works.
export const PROVIDERS = {
  gemini: {
    label: "Google Gemini",
    keyUrl: "https://aistudio.google.com/apikey",
    pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    keyPlaceholder: "AIza…",
    models: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
    note: "Has a free tier (Flash-Lite: 500 requests a day; Flash: 20). Free-tier prompts may be used by Google to improve its models.",
  },
  openai: {
    label: "OpenAI",
    keyUrl: "https://platform.openai.com/api-keys",
    pricingUrl: "https://openai.com/api/pricing",
    keyPlaceholder: "sk-…",
    models: ["gpt-5-mini", "gpt-5-nano"],
    note: "Prepaid credits. Turn auto-recharge off so the credit balance is a hard cap.",
  },
  anthropic: {
    label: "Anthropic Claude",
    keyUrl: "https://platform.claude.com/settings/keys",
    pricingUrl: "https://claude.com/pricing#api",
    keyPlaceholder: "sk-ant-…",
    models: ["claude-haiku-5-5", "claude-sonnet-5-5"],
    note: "Prepaid credits. Turn auto-reload off so the credit balance is a hard cap.",
  },
};

export const PROVIDER_KEYS = Object.keys(PROVIDERS);

export const SECTIONS = {
  profile: "Profile (name, headline, about)",
  research: "Research & publications",
  experience: "Experience",
  education: "Education",
  projects: "Projects",
  skills: "Skills",
  services: "Services",
  certificates: "Certificates",
  contact: "Contact (email, socials, resume — never the phone number)",
};

export const usd = (value) => {
  const n = Number(value || 0);
  if (n === 0) return "$0";
  if (n < 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(2)}`;
};

export const apiError = (error, fallback) =>
  error?.response?.data?.errors?.[0]?.message || error?.response?.data?.message || fallback;

// Personal notes. Limits match the backend (chatbot.constants.js LIMITS).
export const NOTE_LIMITS = { max: 40, title: 120, body: 3000, total: 20000 };

export const SUGGESTED_TOPICS = [
  { title: "About me", hint: "Where you're based, what you do, and what got you into building software." },
  { title: "What I'm looking for", hint: "Roles that interest you, full-time or freelance, remote or on-site, the kind of teams or products you like." },
  { title: "Availability", hint: "When you can start, hours per week, your time zone." },
  { title: "How I work", hint: "Your process, the tools you like, how you keep clients or teammates in the loop." },
  { title: "Proudest work", hint: "The project or result you'd want every visitor to hear about, and why it matters to you." },
  { title: "Currently learning", hint: "Technologies or skills you're picking up right now." },
  { title: "Rates and pricing", hint: 'For example "It depends on scope, email me with details for a quote." Leave it empty if you\'d rather not say.' },
  { title: "Beyond code", hint: "Hobbies and interests. Small personal details make the bot feel human." },
  { title: "Languages", hint: "Languages you speak, for example Nepali, English, Hindi." },
];
