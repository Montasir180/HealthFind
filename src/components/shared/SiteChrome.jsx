"use client";

import { usePathname } from "next/navigation";

import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

/**
 * Renders the public site chrome (Navbar/Footer) everywhere except the
 * dashboard area, which provides its own shell sidebar/header.
 */
export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  if (isDashboard) {
    return children;
  }

  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
