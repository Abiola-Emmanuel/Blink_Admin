// The six pages and their icons, shared by the sidebar and the mobile menu.

export const links = [
  {
    href: "/",
    label: "Overview",
    icon: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  },
  {
    href: "/users",
    label: "Users",
    icon: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M18 15a6 6 0 0 1 4 6" />
      </>
    ),
  },
  {
    href: "/transactions",
    label: "Transactions",
    icon: <path d="M4 8h15l-4-4M20 16H5l4 4" />,
  },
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

export function pageIcon(href) {
  return links.find((link) => link.href === href).icon;
}

export function Icon({ size = 20, children }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      {children}
    </svg>
  );
}
