import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { DbProvider } from "../context/db-context";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Nexiv | Student Learning & Admin Management Portal",
  description: "A specialized online learning platform for UI/UX Design, Power BI Analytics, and Electronics skills.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#030014] text-white selection:bg-purple-500 selection:text-white`}
      >
        <DbProvider>
          {children}
        </DbProvider>
      </body>
    </html>
  );
}
