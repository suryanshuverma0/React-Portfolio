/*
  Order follows the homepage. `desktop: false` keeps an item out of the
  desktop bar (Contact is the CTA button) while still listing it in the
  mobile menu.
*/
export const navbarContent = [
  { label: "Home", mobileLabel: "Home", href: "#home", desktop: false },
  { label: "About", mobileLabel: "About", href: "#about" },
  { label: "Experience", mobileLabel: "Experience", href: "#experience" },
  { label: "Education", mobileLabel: "Education", href: "#education", desktop: false },
  { label: "Projects", mobileLabel: "Projects", href: "#projects" },
  { label: "Research", mobileLabel: "Research", href: "#research" },
  { label: "Skills", mobileLabel: "Skills", href: "#skills" },
  { label: "Services", mobileLabel: "Services", href: "#services", desktop: false },
  { label: "Products", mobileLabel: "Products", href: "#products", desktop: false },
  { label: "Certificates", mobileLabel: "Certificates", href: "#certificates", desktop: false },
  { label: "Blog", mobileLabel: "Blog", href: "/blog" },
  { label: "Contact", mobileLabel: "Contact", href: "#contact", desktop: false },
];
