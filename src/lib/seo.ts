import type { Metadata } from 'next';

export const SITE_URL = 'https://iliopoulos.work';
export const SITE_NAME = 'Nikolas Iliopoulos';
export const JOB_TITLE = 'Full-Stack Software Engineer';
export const DEFAULT_TITLE = `${SITE_NAME} | ${JOB_TITLE}`;
export const DESCRIPTION =
  'Full-stack software engineer, backend leaning, based in NYC. Works on live video streaming at Disney with Go and C++. Experience with Java Spring Boot, distributed systems, Kafka and Redis.';

export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/education',
  '/experience',
  '/skills',
  '/portfolio',
  '/contact',
  '/wall',
] as const;

export const OG_SIZE = { width: 1200, height: 630 };

const OG_IMAGE = {
  url: '/opengraph-image',
  ...OG_SIZE,
  alt: DEFAULT_TITLE,
};

/** Complete openGraph and twitter objects: a page's replaces the layout's. */
export function socialMetadata(
  title: string,
  description: string,
  path?: string,
): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE_NAME,
      title,
      description,
      ...(path ? { url: path } : {}),
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

interface PageMetadataOptions {
  /** Omit for the home page, which uses the default title. */
  title?: string;
  description?: string;
  path: (typeof PUBLIC_ROUTES)[number];
}

export function pageMetadata({
  title,
  description = DESCRIPTION,
  path,
}: PageMetadataOptions): Metadata {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;

  return {
    title: title ?? { absolute: DEFAULT_TITLE },
    description,
    alternates: { canonical: path },
    ...socialMetadata(fullTitle, description, path),
  };
}
