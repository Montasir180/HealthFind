import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import SiteChrome from "@/components/shared/SiteChrome";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "HealthFind",
  description: "HealthFind is a web application that helps users find healthcare providers and services based on their location and specific needs. It provides a user-friendly interface to search for doctors, clinics, hospitals, and other healthcare facilities, along with reviews and ratings from other users.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full bg-[#F8FAFC] antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC]">
        <Suspense
          fallback={
            <>
              <Navbar />
              {children}
              <Footer />
            </>
          }
        >
          <SiteChrome>{children}</SiteChrome>
        </Suspense>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
