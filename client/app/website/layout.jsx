"use client";

import { usePathname } from "next/navigation";
import Navbar from "../../components/website/Navbar";
import { Footer } from "../../components/website/Footer";

export default function WebsiteLayout({ children }) {
  const pathname = usePathname() || "";
  const exact = ["/website/contact", "/website/faq", "/website/food-donations"];
  const nested = ["/website/pets", "/website/lost-found"];
  const designed =
    exact.includes(pathname) ||
    nested.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (designed) return children;

  return (
    <div className="flex min-h-screen h-auto w-full flex-col bg-[#F4F7FB] dark:bg-dark-main">
      <Navbar />
      <main className="flex-1 flex h-auto w-full min-w-0 overflow-x-hidden">
        <div className="w-full">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
