'use client'

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <title>Golf Performance Tracker</title>
        <meta name="description" content="Track your golf scores, participate in monthly draws, and support charities" />
      </head>
      <body className="min-h-full flex flex-col">
        {process.env.NEXT_PUBLIC_SUPABASE_URL ? (
          <AuthProvider>
            {children}
          </AuthProvider>
        ) : (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-red-600 mb-4">Configuration Error</h1>
              <p className="text-gray-600">Supabase URL is not configured. Please check your environment variables.</p>
            </div>
          </div>
        )}
      </body>
    </html>
  );
}
