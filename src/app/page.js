import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-col items-start gap-5 px-6 py-5">
      <Image
        src="/blink-logo.png"
        alt="Blink"
        width={124}
        height={32}
        loading="eager"
      />
      <h1 className="text-[32px] font-semibold">Blink Admin</h1>
      <p className="rounded-full bg-primary px-5 py-3 font-semibold text-surface">
        Primary colour check
      </p>
    </main>
  );
}
