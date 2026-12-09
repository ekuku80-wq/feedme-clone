import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ThemeProvider, ThemeToggle } from "@/components/theme";
import { AuthNav } from "@/features/auth";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FeedMe",
  description: "웹 페이지를 Markdown으로 바꿔 ChatGPT·Claude로 바로 넘기세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <div className="mx-auto w-full max-w-240 px-4 pt-3">
            <header className="flex items-center justify-between border-b py-2">
              <Link
                href="/"
                className="flex items-center gap-2 text-base font-semibold"
              >
                <span className="grid size-6 place-items-center rounded-[calc(var(--radius)*0.6)] bg-primary font-mono text-xs font-bold text-primary-foreground">
                  md
                </span>
                FeedMe
              </Link>
              <div className="flex items-center gap-1">
                <AuthNav />
                <ThemeToggle />
              </div>
            </header>
          </div>
          {children}
          <Toaster position="bottom-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
