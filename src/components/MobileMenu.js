"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, stagger, useReducedMotion } from "motion/react";
import { HiOutlineBars3, HiOutlineXMark } from "react-icons/hi2";
import LogoutButton from "./LogoutButton";
import { Icon, mainLinks, moreLinks } from "./links";

const links = [...mainLinks, ...moreLinks];

// Screens 769px and wider use the desktop menus (see --breakpoint-desk).
const desktopQuery = "(min-width: 769px)";

// The circle that opens: how it looks when `open` and `closed`.
function menuVariants(circle, reduced) {
  if (reduced) return { closed: { opacity: 0 }, open: { opacity: 1 } };

  const { x, y, radius } = circle;
  return {
    closed: {
      clipPath: `circle(0px at ${x}px ${y}px)`,
      // Waits for the links to leave first, so closing is opening in reverse.
      transition: {
        duration: 0.3,
        ease: "easeIn",
        delay: 0.2,
        delayChildren: stagger(0.03, { from: "last" }),
      },
    },
    open: {
      clipPath: `circle(${radius}px at ${x}px ${y}px)`,
      transition: {
        duration: 0.35,
        ease: "easeOut",
        delayChildren: stagger(0.045, { startDelay: 0.15 }),
      },
    },
  };
}

const linkVariants = {
  closed: { opacity: 0, x: 60, rotate: 6, transition: { duration: 0.15 } },
  open: { opacity: 1, x: 0, rotate: 0, transition: { type: "spring", duration: 0.4, bounce: 0.3 } },
};

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [circle, setCircle] = useState({ x: 0, y: 0, radius: 0 });
  const button = useRef(null);
  const pathname = usePathname();
  const reduced = useReducedMotion();

  function toggle() {
    if (!open) {
      // Start the circle at the middle of the button, big enough to reach
      // the farthest corner of the screen.
      const box = button.current.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      setCircle({ x, y, radius: Math.ceil(radius) + 100 }); // spare for phone toolbars
    }
    setOpen(!open);
  }

  // While the menu is open: lock scrolling, keep the keyboard inside the menu,
  // and close on Escape, the back button, or a wider screen.
  useEffect(() => {
    if (!open) return;

    const page = document.documentElement;
    const behind = document.querySelectorAll("main, [data-behind-menu]");
    const desktop = window.matchMedia(desktopQuery);
    const close = () => setOpen(false);
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      close();
      button.current.focus();
    };

    page.style.overflow = "hidden";
    behind.forEach((element) => (element.inert = true));
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", close);
    desktop.addEventListener("change", close);

    return () => {
      page.style.overflow = "";
      behind.forEach((element) => (element.inert = false));
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", close);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <div className="desk:hidden">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="relative z-50 flex size-11 items-center justify-center rounded-full bg-surface"
      >
        {/* The two icons sit on top of each other; one turns out as the other turns in. */}
        <span aria-hidden="true" className="relative block size-6 text-ink">
          <motion.span
            initial={false}
            animate={{ opacity: open ? 0 : 1, rotate: open ? 90 : 0 }}
            className="absolute inset-0"
          >
            <HiOutlineBars3 className="size-6" />
          </motion.span>
          <motion.span
            initial={false}
            animate={{ opacity: open ? 1 : 0, rotate: open ? 0 : -90 }}
            className="absolute inset-0"
          >
            <HiOutlineXMark className="size-6" />
          </motion.span>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Menu"
            variants={menuVariants(circle, reduced)}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 flex flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-primary px-6 pt-24 pb-8"
          >
            <ul className="flex flex-col gap-2">
              {links.map((link) => {
                const active = pathname === link.href;
                return (
                  <motion.li key={link.href} variants={reduced ? undefined : linkVariants}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-12 items-center gap-4 rounded-2xl px-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-surface ${
                        active ? "bg-surface text-primary" : "text-surface"
                      }`}
                    >
                      <Icon>{link.icon}</Icon>
                      {link.label}
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
            {/* mt-auto pushes it to the bottom of the screen. */}
            <motion.div variants={reduced ? undefined : linkVariants} className="mt-auto pt-6">
              <LogoutButton look="menu" />
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
