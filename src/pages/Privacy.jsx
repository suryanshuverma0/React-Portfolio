import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Footer from "../components/layout/Footer";
import Container from "../components/ui/Container";
import SEO from "../components/common/SEO";

/*
  Privacy policy. AdSense requires one on every site that shows its ads,
  and its EU consent message links here. Keep it in step with what the
  site actually does: lib/tracker.js, lib/ga.js, lib/adsense.js, the
  contact form, blog comments and the AI chat widget.
*/

const UPDATED = "December 20, 2026";
const CONTACT_EMAIL = "suryanshuverma.dev@gmail.com";

const Section = ({ title, children }) => (
  <section className="mb-10">
    <h2 className="text-title mb-3">{title}</h2>
    <div className="space-y-3 text-body">{children}</div>
  </section>
);

function Privacy() {
  return (
    <main className="min-h-screen bg-background">
      <SEO
        title="Privacy Policy | Suryanshu Verma"
        description="How suryanshuverma.com.np collects and uses data, including analytics, cookies and Google AdSense advertising."
      />

      <Container className="section max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-small text-secondary hover:text-primary transition-all mb-8"
        >
          <ArrowLeft size={16} />
          Home
        </Link>

        <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.05] mb-4">Privacy Policy</h1>
        <p className="text-small text-muted mb-12">Last updated {UPDATED}</p>

        <Section title="Who runs this site">
          <p>
            suryanshuverma.com.np is the personal portfolio and blog of Suryanshu Verma, Nepal. Questions about this
            policy or your data: <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </Section>

        <Section title="What is collected">
          <p>
            <strong>Visit analytics (first-party).</strong> To understand how the site is used, it records pages and
            sections viewed, time spent, scroll depth, clicks on links and downloads, plus your browser, device type,
            screen size, language, referring site and an approximate location derived from your IP address. A random
            visitor ID and session ID are kept in your browser&apos;s local storage. What you type into forms is never
            recorded by this tracker.
          </p>
          <p>
            <strong>Google Analytics.</strong> The site uses Google Analytics 4, which sets cookies and sends usage data
            to Google. See{" "}
            <a className="underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">
              how Google uses information from sites that use its services
            </a>
            .
          </p>
          <p>
            <strong>Contact form and blog comments.</strong> When you send a message or comment, the name, email address
            and text you enter are stored so they can be read and answered. Comment names and text are shown publicly;
            email addresses are never published.
          </p>
          <p>
            <strong>AI chat assistant.</strong> If you use the chat bubble, your questions and the recent conversation
            are sent to the AI provider that writes the answers (Google Gemini, OpenAI or Anthropic Claude). Conversations
            may be stored with your approximate country, IP address and an anonymous visitor ID so the owner can review
            them; they are deleted automatically after a set period (90 days by default). Don&apos;t share sensitive
            personal information in the chat.
          </p>
        </Section>

        <Section title="Advertising (Google AdSense)">
          <p>
            Some pages show ads served by Google AdSense. Google and its partners use cookies and similar technologies to
            serve ads based on your visits to this and other websites, to limit how often you see an ad, and to measure
            ad performance and detect fraud.
          </p>
          <p>
            You can turn off personalized advertising in{" "}
            <a className="underline" href="https://adssettings.google.com" target="_blank" rel="noreferrer">
              Google Ads Settings
            </a>
            , or opt out of many third-party vendors at{" "}
            <a className="underline" href="https://www.aboutads.info/choices" target="_blank" rel="noreferrer">
              aboutads.info
            </a>
            . Learn more in{" "}
            <a className="underline" href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer">
              how Google uses cookies in advertising
            </a>
            .
          </p>
          <p>
            Visitors in the EEA, UK and Switzerland are asked for consent through Google&apos;s consent message before
            personalized ads are shown, and can change that choice at any time from the privacy settings link it adds
            to the page.
          </p>
        </Section>

        <Section title="How data is used and shared">
          <p>
            Data is used only to run and improve this site, answer messages, keep it secure and show ads. It is not
            sold. Beyond Google (Analytics and AdSense, as above), it is processed by the services that host the site
            and its database, which act on its behalf.
          </p>
        </Section>

        <Section title="Your choices">
          <p>
            You can block or delete cookies and local storage in your browser settings; the site still works without
            them. To ask for a copy of, or deletion of, a message or comment you sent, email{" "}
            <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </Section>

        <Section title="Changes">
          <p>If this policy changes, the date at the top of this page is updated.</p>
        </Section>
      </Container>

      <Footer />
    </main>
  );
}

export default Privacy;
