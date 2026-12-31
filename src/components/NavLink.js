"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const radius = 14;

// A sidebar link with a blue highlight when you are on its page.
// The links share one highlight, so it slides between them.
export default function NavLink({ href, children }) {
  const pathname = usePathname();
  const active =
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      style={{ borderRadius: radius }}
      className={`relative isolate flex min-h-11 items-center gap-3 px-3.5 font-semibold transition-colors duration-200 ${
        active ? "text-surface" : "text-nav hover:text-primary"
      }`}
    >
      {active && (
        <motion.span
          layoutId="menu-highlight"
          aria-hidden="true"
          style={{ borderRadius: radius }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="absolute inset-0 -z-10 bg-primary"
        />
      )}
      {children}
    </Link>
  );
}
