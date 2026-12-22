"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A menu link that turns blue when you are on its page.
export default function NavLink({ href, className = "", children }) {
  const pathname = usePathname();
  const active =
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${className} ${active ? "bg-primary text-surface" : "text-nav hover:text-primary"}`}
    >
      {children}
    </Link>
  );
}
