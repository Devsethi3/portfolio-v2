import type { Metadata } from "next"

export const SITE_URL = "https://www.devsethi.me"
export const SITE_NAME = "Dev Sethi"
export const SITE_DESCRIPTION =
  "The work, experiments, and notes of Dev Sethi, a product engineer and full-stack developer in Delhi."

const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 600,
  alt: "Dev Sethi, Product Engineer, with an illustrated portrait",
}

type PageMetadata = {
  title: string
  description: string
  path: `/${string}`
  image?: {
    path: `/${string}`
    width: number
    height: number
    alt: string
  }
}

export function createPageMetadata({
  title,
  description,
  path,
  image,
}: PageMetadata): Metadata {
  const socialTitle = path === "/" ? title : `${title} | ${SITE_NAME}`
  const socialImage = image
    ? {
        url: `${SITE_URL}${image.path}`,
        width: image.width,
        height: image.height,
        alt: image.alt,
      }
    : OG_IMAGE

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: `${SITE_URL}${path}`,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      creator: "@imsethidev",
      site: "@imsethidev",
      images: [socialImage.url],
    },
  }
}
