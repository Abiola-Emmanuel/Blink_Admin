"use client";

// The animation building blocks, so timings are easy to change in one place.
import { useLayoutEffect, useRef } from "react";
import { animate, motion, MotionConfig, useReducedMotion } from "motion/react";
import { count, shortNaira } from "@/lib/format";

const quick = { duration: 0.2, ease: "easeOut" };

// reducedMotion="user" switches off sliding and growing for people who have
// asked their device for less motion. Gentle fades still happen.
export function MotionSettings({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Fades and slides up when it appears. `delay` is used to stagger cards.
export function FadeUp({ delay = 0, className, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Lifts slightly while the mouse is over it.
export function HoverLift({ as = "div", children, ...props }) {
  const reduced = useReducedMotion();
  const Element = motion[as];

  return (
    <Element whileHover={reduced ? undefined : { y: -2 }} transition={quick} {...props}>
      {children}
    </Element>
  );
}

// Wraps a button or link: grows a little on hover, shrinks when pressed.
export function Pressable({ className = "", children }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      whileHover={reduced ? undefined : { scale: 1.03 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={quick}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const formats = { count, shortNaira };

// A number that counts up from zero. `format` is "count" or "shortNaira".
export function CountUp({ value, format }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (reduced) return;

    const text = ref.current.firstChild;
    const show = (number) => {
      // Whole numbers while counting, then the exact value at the end.
      text.nodeValue = formats[format](number === value ? value : Math.round(number));
    };

    show(0);
    const controls = animate(0, value, { duration: 1, ease: "easeOut", onUpdate: show });

    return () => {
      controls.stop();
      show(value);
    };
  }, [value, format, reduced]);

  return <span ref={ref}>{formats[format](value)}</span>;
}
