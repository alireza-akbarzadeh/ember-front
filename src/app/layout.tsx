import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";

import { QueryProvider } from "@/providers/query-provider";
import { ThemeScript } from "@/components/theme-surface";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ember — Hot Food Delivered Fast",
  description: "Kitchen-hot meals from the best local kitchens, at your door fast.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/*
          Must live in the root layout, which is rendered into the document
          once. React does not execute a <script> it renders on the client, so
          the same tag inside a nested layout runs on a hard load and silently
          does nothing after a client-side navigation — plus it logs a warning.
        */}
        <ThemeScript />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
