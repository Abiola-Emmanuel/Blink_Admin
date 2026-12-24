import * as motion from "motion/react-client";

// Smallest first, because they grow in this order. Phones use half the size.
const circles = [
  "size-[150px] desk:size-[300px]",
  "size-[320px] desk:size-[640px]",
  "size-[520px] desk:size-[1040px]",
  "size-[750px] desk:size-[1500px]",
];

// The see-through circles on the blue panels of the login and 404 pages.
// The panel around them needs "relative" and "overflow-hidden".
export default function PanelCircles() {
  return (
    // A single point; every circle is centred on it.
    <div aria-hidden="true" className="absolute top-8 right-12 desk:top-30 desk:right-19">
      {circles.map((size, index) => (
        <motion.div
          key={size}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: index * 0.1 }}
          className={`absolute -translate-1/2 rounded-full bg-surface/8 ${size}`}
        />
      ))}
    </div>
  );
}
