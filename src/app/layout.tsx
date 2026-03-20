import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import QueryProvider from "@/providers/QueryProvider";
import { SessionProvider } from "@/providers/SessionProvider";
import { GoogleAnalytics } from "@next/third-parties/google";

import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NoteFlow",
  description: "The ultimate note taking experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#080808] text-white antialiased`}>
        <SessionProvider>
          <QueryProvider>
            {children}
            <Toaster theme="dark" position="bottom-right" />
          </QueryProvider>
        </SessionProvider>
        <GoogleAnalytics gaId="G-K7ZZG8KT62" />
      </body>
    </html>
  );
}