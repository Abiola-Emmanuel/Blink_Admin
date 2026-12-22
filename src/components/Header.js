import Image from "next/image";
import Link from "next/link";
import NavLink from "./NavLink";
import MobileMenu from "./MobileMenu";
import { mainLinks } from "./links";
import { admin } from "@/data/sample";

export default function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/" data-behind-menu>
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
      <nav aria-label="Main" className="hidden desk:flex flex-wrap gap-1 rounded-[28px] bg-surface p-1.5">
        {mainLinks.map((link) => (
          <NavLink
            key={link.href}
            href={link.href}
            menu="top"
            radius={999}
            className="px-[18px] py-3"
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="hidden rounded-full bg-surface px-[18px] py-3 font-semibold desk:block">
        {admin.name}
      </div>
      <MobileMenu />
    </header>
  );
}
