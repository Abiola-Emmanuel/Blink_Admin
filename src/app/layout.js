import { Plus_Jakarta_Sans } from "next/font/google";
import { MotionSettings } from "@/components/animations";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata = {
  title: { default: "Blink Admin", template: "%s · Blink Admin" },
  description: "Admin dashboard for Blink",
};

// Shared by every page, including /login. The menus are in (dashboard)/layout.js.
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <MotionSettings>{children}</MotionSettings>
      </body>
    </html>
  );
}
