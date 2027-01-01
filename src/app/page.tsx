import IntroSection from '@/components/sections/intro/IntroSection';
import { JOB_TITLE, SITE_NAME, SITE_URL, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ path: '/' });

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE_NAME,
  url: SITE_URL,
  jobTitle: JOB_TITLE,
  worksFor: {
    '@type': 'Organization',
    name: 'The Walt Disney Company',
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'National and Kapodistrian University of Athens',
  },
  sameAs: [
    'https://github.com/nikolasil',
    'https://linkedin.com/in/nikolasiliopoulos',
    'https://stackoverflow.com/users/13285897',
    'https://kaggle.com/nikolasil2000',
  ],
};

export default function IntroPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <IntroSection />
    </>
  );
}
