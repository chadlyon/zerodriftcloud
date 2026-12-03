import type { Metadata } from "next";
import { ChatWidget } from "./components/chat-form";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.zerodriftcloud.com"),
  title: "Zero Drift Cloud Consulting | Software Delivery, Cloud & Platform Engineering",
  description:
    "Chad Lyon helps engineering teams modernize software delivery, build reliable cloud platforms, and ship with confidence.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Zero Drift Cloud Consulting | Software Delivery, Cloud & Platform Engineering",
    description:
      "Principal software engineering consulting for DevOps modernization, release automation, and scalable cloud platforms.",
    type: "website",
    url: "https://www.zerodriftcloud.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
