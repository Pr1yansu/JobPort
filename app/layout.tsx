import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { SessionProvider } from "next-auth/react";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});

const siteName = "JobPort";
const siteDescription =
  "Jobs that are open today, with their pay and the day they close. Apply with one tap and follow every step.";

const { NEXT_PUBLIC_APP_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
const siteUrl =
  NEXT_PUBLIC_APP_URL ||
  (VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  description: siteDescription,
  openGraph: { type: "website", siteName, title: siteName, description: siteDescription },
  twitter: { card: "summary", title: siteName, description: siteDescription },
};

export const viewport: Viewport = {
  themeColor: "#F5F6F8",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content="upgrade-insecure-requests" />
      </head>
      <body className={`${schibsted.variable} font-sans antialiased`}>
        <SessionProvider>
          <QueryProvider>
            {children}
            <Toaster />
          </QueryProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
