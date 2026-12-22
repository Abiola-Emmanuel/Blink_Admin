// Small building blocks shared by the pages.
import { HoverLift } from "./animations";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-[26px] font-semibold desk:text-[32px]">{title}</h1>
        <p className="mt-1 text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

// A white rounded box with an optional heading.
export function Card({ title, className = "", children, ...props }) {
  return (
    <HoverLift as="section" className={`min-w-0 rounded-[18px] bg-surface p-5 ${className}`} {...props}>
      {title && <h2 className="mb-4 text-lg font-bold">{title}</h2>}
      {children}
    </HoverLift>
  );
}
