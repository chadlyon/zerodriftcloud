import type { Metadata, Viewport } from "next";
import "./globals.css";

const seoTitle = "Zero Drift Cloud Consulting | Release with Confidence";
const seoDescription =
  "Principal DevOps & CI/CD architecture by Chad Lyon. Turn rapid, AI-assisted commits into dependable production deployments with automated verification gates, Azure & AWS Infrastructure-as-Code, and zero-downtime releases.";
const siteUrl = "https://zerodriftcloud.com";
const siteName = "Zero Drift Cloud Consulting LLC";
const socialImage = `${siteUrl}/og-preview.png`;
const organizationId = `${siteUrl}/#organization`;
const websiteId = `${siteUrl}/#website`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: seoTitle,
  description: seoDescription,
  keywords: [
    "DevOps consulting Philadelphia",
    "AWS consulting",
    "Azure consulting",
    "cloud platform engineering",
    "Kubernetes consulting",
    "CI/CD modernization",
    "GitOps consulting",
    "nationwide DevOps consulting",
  ],
  authors: [{ name: "Chad Lyon" }],
  creator: "Chad Lyon",
  publisher: "Zero Drift Cloud Consulting LLC",
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "SSuwDuham92l6cei06Vm-7RqJwB5q6RnB08aYQBMTjU",
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/favicon.svg",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: seoTitle,
    description: seoDescription,
    siteName,
    locale: "en_US",
    type: "website",
    url: siteUrl,
    images: [
      {
        url: "/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Zero Drift Cloud Consulting — release with confidence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
    images: ["/og-preview.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0F19" },
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": organizationId,
      name: siteName,
      url: siteUrl,
      description: seoDescription,
      email: "clyon@zerodriftcloud.com",
      logo: {
        "@type": "ImageObject",
        url: socialImage,
        contentUrl: socialImage,
        width: 1200,
        height: 630,
      },
      image: socialImage,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Berwyn",
        addressRegion: "PA",
        postalCode: "19312",
        addressCountry: "US",
      },
      areaServed: [
        {
          "@type": "City",
          name: "Philadelphia",
        },
        {
          "@type": "Country",
          name: "United States",
        },
      ],
      founder: {
        "@type": "Person",
        name: "Chad Lyon",
        jobTitle: "Principal Software Engineer and DevOps Consultant",
      },
      knowsAbout: [
        "DevOps consulting",
        "Amazon Web Services",
        "Microsoft Azure",
        "Kubernetes",
        "CI/CD",
        "GitOps",
        "Platform engineering",
        "Infrastructure as Code",
        "Progressive delivery",
        "Observability",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "DevOps and Cloud Consulting Services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Cloud and Platform Engineering",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "CI/CD and GitOps Modernization",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Release Engineering and Observability",
            },
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: siteUrl,
      name: siteName,
      publisher: {
        "@id": organizationId,
      },
      primaryImageOfPage: socialImage,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
