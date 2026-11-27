import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, SiteFooter } from "@/components/site";
import "./globals.css";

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
  title: "Share My Bag — Home is closer than you think",
  description: "Find a little piece of home with Share My Bag, a luggage-space marketplace for Ireland.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
