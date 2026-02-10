import type { Metadata } from "next";
import { Oswald, Teko, Inter, Orbitron } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { ToastContainer } from "@/components/ui/Toast";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

const teko = Teko({
  variable: "--font-teko",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IT Super League",
  description:
    "IT Super League — The Ultimate Football Auction Experience",
  themeColor: "#0a0e1a",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "IT Super League",
    description: "The ultimate classroom football auction experience",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${oswald.variable} ${teko.variable} ${inter.variable} ${orbitron.variable} antialiased`}
      >
        <Navbar />
        {children}
        <ToastContainer />
      </body>
    </html>
  );
}

