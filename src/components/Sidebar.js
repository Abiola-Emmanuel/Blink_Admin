import * as motion from "motion/react-client";
import { LogoLink } from "./Header";
import LogoutButton from "./LogoutButton";
import NavLink from "./NavLink";
import { Icon, links } from "./links";

// The menu from 1024px wide (lg). It stays in place while the page scrolls, and
// scrolls inside itself on a short screen. The blue highlight needs `fixed` (not
// sticky) and layoutScroll to slide from the right place after scrolling.
// The layout leaves room for it on the left.
export default function Sidebar() {
  return (
    <motion.div
      layoutScroll
      className="fixed inset-y-5 left-5 hidden w-56 flex-col overflow-y-auto rounded-3xl bg-surface p-3 lg:flex"
    >
      <LogoLink className="mx-3 mt-3 mb-7 self-start" />
      <nav aria-label="Main" className="flex flex-col gap-1">
        {links.map((link) => (
          <NavLink key={link.href} href={link.href}>
            <Icon>{link.icon}</Icon>
            {link.label}
          </NavLink>
        ))}
      </nav>
      {/* mt-auto pushes it to the bottom. */}
      <div className="mt-auto pt-6">
        <div className="flex items-center gap-2.5 border-t border-line px-3 pt-4 pb-2 font-semibold">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-primary/10 font-bold text-primary"
          >
            A
          </span>
          Admin
        </div>
        <LogoutButton look="sidebar" />
      </div>
    </motion.div>
  );
}
