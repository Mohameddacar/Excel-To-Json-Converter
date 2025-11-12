import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/auth-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Excel to JSON Converter - Authenticated",
  description: "Convert Excel files to JSON with user authentication and history tracking",
  keywords: ["Excel", "JSON", "Converter", "Authentication", "Supabase"],
  authors: [{ name: "Excel Converter Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Excel to JSON Converter",
    description: "Convert Excel files to JSON with user authentication",
    url: "https://chat.z.ai",
    siteName: "Excel Converter",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Excel to JSON Converter",
    description: "Convert Excel files to JSON with user authentication",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
