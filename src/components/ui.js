// Small building blocks shared by the pages.
import { HoverLift } from "./animations";
import { Icon, pageIcon } from "./links";

export const inputStyle =
  "min-h-11 w-full rounded-xl border border-field px-3.5 font-normal disabled:cursor-not-allowed disabled:bg-subtle max-desk:text-base";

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

// Shown inside a Card when there is nothing to list. `page` is the address of
// the page whose icon it shows. `small` is for a card that has its own heading.
export function EmptyState({ page, title, small = false, children }) {
  const Heading = small ? "h3" : "h2";

  return (
    <div className={`flex flex-col items-center text-center ${small ? "py-2" : "py-13"}`}>
      <div
        className={`flex items-center justify-center rounded-full bg-primary/10 text-primary ${small ? "size-14" : "size-22"}`}
      >
        <Icon size={small ? 24 : 36}>{pageIcon(page)}</Icon>
      </div>
      <Heading className={`font-bold ${small ? "mt-3" : "mt-6 text-lg"}`}>{title}</Heading>
      <p className="mt-1 max-w-90 leading-normal text-muted">{children}</p>
    </div>
  );
}
