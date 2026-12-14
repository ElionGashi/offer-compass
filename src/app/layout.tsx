import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { CURRENT_RULES } from "@/lib/payroll/rules";
import { site } from "@/lib/site";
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
  title: { default: `${site.name} — net pay & job offer comparison for Kosovo`, template: `%s · ${site.name}` },
  description:
    "Compare job offers side by side: Kosovo net salary after pension and income tax, remote USD contracts, perks, and the real cost of your commute.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-line bg-card/70 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <Logo className="size-7 text-ink" />
              {site.name}
            </Link>
            <nav className="flex items-center gap-4 text-sm text-muted">
              <a className="hover:text-ink" href="/api/net-salary?gross=1000">
                JSON API
              </a>
              {site.repoUrl && (
                <a className="hover:text-ink" href={site.repoUrl}>
                  GitHub
                </a>
              )}
            </nav>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t border-line text-sm text-muted">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 sm:flex-row sm:justify-between sm:px-6">
            <p>
              Built by {site.author}. Estimates only — not tax or legal advice.
            </p>
            <p>Payroll rules: {CURRENT_RULES.label}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
