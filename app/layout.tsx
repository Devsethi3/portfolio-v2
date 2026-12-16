import localFont from "next/font/local"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo"

const geist = localFont({
  src: "./fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-geist",
})

const fontMono = localFont({
  src: "./fonts/geist-mono.woff2",
  weight: "100 900",
  variable: "--font-mono",
})

const caveat = localFont({
  src: "./fonts/caveat.woff2",
  weight: "700",
  variable: "--font-caveat",
})

const fraunces = localFont({
  src: "./fonts/fraunces.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  preload: false,
})

const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk.woff2",
  weight: "300 700",
  variable: "--font-space-grotesk",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Dev Sethi",
    template: "%s | Dev Sethi",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Dev Sethi",
    description: SITE_DESCRIPTION,
    images: [{
      url: "/og-image.png",
      width: 1200,
      height: 600,
      alt: "Dev Sethi, Product Engineer, with an illustrated portrait",
    }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@imsethidev",
    creator: "@imsethidev",
    title: "Dev Sethi",
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
}

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      jobTitle: "Product Engineer",
      sameAs: ["https://x.com/imsethidev", "https://github.com/Devsethi3"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
      hasPart: [
        {
          "@type": "WebPage",
          name: "Clause case study",
          url: `${SITE_URL}/work/clause`,
          description:
            "Design and engineering of a contract workflow for independent professionals.",
        },
        {
          "@type": "WebPage",
          name: "Archway case study",
          url: `${SITE_URL}/work/archway`,
          description:
            "An open-source architecture canvas for developers to design systems, spot risks, and create project scaffolding.",
        },
        {
          "@type": "WebPage",
          name: "Notch Toast case study",
          url: `${SITE_URL}/work/notch-toast`,
          description:
            "An open-source React toast library with morphing notifications and notch or floating display modes.",
        },
        {
          "@type": "WebPage",
          name: "Pixel case study",
          url: `${SITE_URL}/work/pixel`,
          description:
            "An open-source collection of shader backgrounds for React and Next.js.",
        },
      ],
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        caveat.variable,
        fraunces.variable,
        spaceGrotesk.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <script defer src="https://cloud.umami.is/script.js" data-website-id="8d5ddca6-fb49-46f8-94cd-ff4d2becbccc"></script>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
