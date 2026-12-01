import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/lib/Footer";
import PageTracking from "@/lib/PageTracking";
import UpdateNotice from "@/lib/UpdateNotice";

export const metadata: Metadata = { title: "Startup School Gemma Lab" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <Footer />
        <UpdateNotice />
        <PageTracking />
      </body>
    </html>
  );
}
