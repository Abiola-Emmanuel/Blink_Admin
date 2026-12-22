import { Plus_Jakarta_Sans } from "next/font/google";
import { MotionSettings } from "@/components/animations";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata = {
  title: { default: "Blink Admin", template: "%s · Blink Admin" },
  description: "Admin dashboard for Blink",
};

// Everything here appears on every page; {children} is the page itself.
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col gap-5 px-4 py-4 desk:px-6 desk:py-5">
        <MotionSettings>
          <Header />
          <div className="flex flex-1 flex-col gap-5 lg:flex-row">
            <Sidebar />
            <main className="flex min-w-0 flex-1 flex-col gap-4">{children}</main>
          </div>
        </MotionSettings>
      </body>
    </html>
  );
}
