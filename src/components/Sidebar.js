import NavLink from "./NavLink";
import { Icon, moreLinks } from "./links";

export default function Sidebar() {
  return (
    <nav
      aria-label="More"
      className="hidden flex-wrap gap-2 desk:flex rounded-3xl bg-surface p-2 lg:w-45 lg:shrink-0 lg:flex-col lg:flex-nowrap"
    >
      {moreLinks.map((link) => (
        <NavLink
          key={link.href}
          href={link.href}
          menu="side"
          radius={14}
          className="flex items-center gap-3 px-3.5 py-3 font-semibold"
        >
          <Icon>{link.icon}</Icon>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
