import Link from "next/link";
import { FadeUp, Pressable } from "@/components/animations";
import PanelCircles from "@/components/PanelCircles";

export const metadata = { title: "Page not found" };

// Shown for any address that doesn't exist. Being outside (dashboard), it has
// no menus. Logged-out visitors never see it: proxy.js sends them to /login.
export default function NotFound() {
  return (
    <main className="relative m-5 flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[28px] bg-primary px-6 py-12 text-center text-surface">
      <PanelCircles />
      <FadeUp delay={0.1} className="relative">
        <p className="text-[clamp(112px,22vw,260px)] leading-none font-bold tracking-[-0.05em]">
          404
        </p>
      </FadeUp>
      <FadeUp delay={0.2} className="relative mt-4">
        <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em] desk:text-[32px]">
          This page doesn&apos;t exist
        </h1>
      </FadeUp>
      <FadeUp delay={0.25} className="relative mt-3">
        <p className="text-[15px] leading-6">
          The address may be wrong, or the page may have moved.
        </p>
      </FadeUp>
      <FadeUp delay={0.3} className="relative mt-8">
        <Pressable>
          <Link
            href="/"
            className="flex h-[50px] items-center justify-center rounded-full bg-surface px-7 text-[15px] font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface"
          >
            Back to overview
          </Link>
        </Pressable>
      </FadeUp>
    </main>
  );
}
