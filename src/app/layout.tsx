import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PromptVerse AI | Find Your Perfect Prompt",
  description:
    "PromptVerse AI is the universal prompt engine for every industry. Discover curated prompt libraries, build custom AI prompts, and analyze your own instantly.",
  metadataBase: new URL("https://agentic-1f332642.vercel.app"),
  openGraph: {
    title: "PromptVerse AI",
    description:
      "Universal AI-powered prompt generator, library, and analyzer for every profession.",
    url: "https://agentic-1f332642.vercel.app",
    siteName: "PromptVerse AI",
    images: [
      {
        url: "/og-banner.svg",
        width: 1200,
        height: 630,
        alt: "PromptVerse AI dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptVerse AI",
    description:
      "The universal prompt engine for marketers, educators, builders, and creators.",
    images: ["/og-banner.svg"],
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-50`}
      >
        <div className="bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_60%)] min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
