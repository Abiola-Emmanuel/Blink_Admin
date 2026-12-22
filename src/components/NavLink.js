"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

// A menu link with a blue highlight when you are on its page.
// Links with the same `menu` name share one highlight, so it slides between them.
export default function NavLink({ href, menu, radius, className = "", children }) {
  const pathname = usePathname();
  const active =
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      style={{ borderRadius: radius }}
      className={`relative isolate transition-colors duration-200 ${className} ${
        active ? "text-surface" : "text-nav hover:text-primary"
      }`}
    >
      {active && (
        <motion.span
          layoutId={`${menu}-highlight`}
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
