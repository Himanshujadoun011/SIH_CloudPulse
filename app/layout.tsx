import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/auth-context";

export const metadata: Metadata = {
  title: "CrowdPulse - Privacy-First Crowd Intelligence & Prediction",
  description: "Predict crowds before they become unsafe. Privacy-preserving crowd monitoring and early surge forecasting for civic safety.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased light">
      <body className="min-h-full flex flex-col bg-background text-on-background font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

