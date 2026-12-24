import { FadeUp } from "@/components/animations";

// Unlike layout.js, a template is created afresh on navigation,
// so the page content animates in. The menus stay still.
export default function Template({ children }) {
  return <FadeUp className="flex flex-col gap-4">{children}</FadeUp>;
}
