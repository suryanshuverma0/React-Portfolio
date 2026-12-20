import { Link, useLocation } from "react-router-dom";

import { motion } from "framer-motion";

function NavItem({ item, mobile = false, active = false, onClick }) {
  const location = useLocation();

  const isHash = item.href.startsWith("#");
  const onHomePage = location.pathname === "/";

  // On the homepage, hash items are plain in-page anchors. Anywhere else
  // (e.g. /blog), they need to route back to "/" first — ScrollToHash
  // then handles scrolling to the section once we land there.
  const isRoute = !isHash || !onHomePage;

  const LinkComponent = isRoute ? Link : "a";
  const linkProp = isRoute
    ? { to: isHash ? `/${item.href}` : item.href }
    : { href: item.href };

  if (mobile) {
    return (
      <LinkComponent
        {...linkProp}
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        className={`
          group

          flex
          items-center
          justify-between

          py-3

          border-b
          border-border

          text-[17px]
          font-medium

          tracking-tight

          transition-colors

          ${active ? "text-primary" : "text-secondary hover:text-primary"}
        `}
      >
        {item.mobileLabel}
      </LinkComponent>
    );
  }

  return (
    <LinkComponent
      {...linkProp}
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={`
        relative
        isolate

        h-9
        px-3.5

        inline-flex
        items-center
        justify-center

        rounded-lg

        text-[14px]
        font-medium

        tracking-tight

        transition-colors
        duration-200

        ${active ? "text-primary" : "text-secondary hover:text-primary"}
      `}
    >
      {/* Shared pill that slides between the active items */}
      {active && (
        <motion.span
          layoutId="nav-active"
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
          className="absolute inset-0 -z-10 rounded-lg bg-surface"
        />
      )}

      {item.label}
    </LinkComponent>
  );
}

export default NavItem;
