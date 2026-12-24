import { FadeUp } from "./animations";
import PanelCircles from "./PanelCircles";

// The blue side of the login page. On phones it is a short header with a
// curved bottom edge.
export default function LoginPanel() {
  return (
    <div className="h-[232px] shrink-0 desk:h-auto desk:w-[45%] desk:py-5 desk:pl-5">
      <div className="relative flex h-full items-end overflow-hidden rounded-[0_0_50%_50%/0_0_44px_44px] bg-primary px-6 pb-[46px] desk:rounded-[28px] desk:px-12 desk:pb-10">
        <PanelCircles />
        <FadeUp delay={0.1} className="relative">
          <p className="text-[31px] leading-[1.08] font-bold tracking-[-0.03em] text-surface desk:text-[clamp(28px,3.6vw,52px)]">
            Manage Blink
            <br />
            from one place.
          </p>
        </FadeUp>
      </div>
    </div>
  );
}
