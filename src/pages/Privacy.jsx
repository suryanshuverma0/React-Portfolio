import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Footer from "../components/layout/Footer";
import Container from "../components/ui/Container";
import SEO from "../components/common/SEO";
import PrivacyPolicy from "../components/content/PrivacyPolicy";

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

        <PrivacyPolicy />
      </Container>

      <Footer />
    </main>
  );
}

export default Privacy;
