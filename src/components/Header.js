import Image from "next/image";
import Link from "next/link";
import MobileMenu from "./MobileMenu";

// Phones and tablets only. From 1024px wide, Sidebar.js takes its place.
export default function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
      <LogoLink data-behind-menu />
      <MobileMenu />
    </header>
  );
}

export function LogoLink(props) {
  return (
    <Link href="/" {...props}>
      <Image
        src="/blink-logo.png"
        alt="Blink"
        width={1204}
        height={310}
        sizes="124px"
        loading="eager"
        className="h-auto w-[124px]"
      />
    </Link>
  );
}
