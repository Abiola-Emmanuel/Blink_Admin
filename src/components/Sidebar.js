import NavLink from "./NavLink";

const links = [
  {
    href: "/support",
    label: "Support",
    icon: <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" />,
  },
  {
    href: "/admins",
    label: "Admins",
    icon: <path d="M12 3l8 3v5c0 5-3.500 8-8 10-4.500-2-8-5-8-10V6z" />,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <>
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="17" r="2" />
      </>
    ),
  },
];

export default function Sidebar() {
  return (
    <nav
      aria-label="More"
      className="flex flex-wrap gap-2 rounded-3xl bg-surface p-2 lg:w-45 lg:shrink-0 lg:flex-col lg:flex-nowrap"
    >
      {links.map((link) => (
        <NavLink
          key={link.href}
          href={link.href}
          menu="side"
          radius={14}
          className="flex items-center gap-3 px-3.5 py-3 font-semibold"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {link.icon}
          </svg>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
