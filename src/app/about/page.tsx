import AboutSection from '@/components/sections/about/AboutSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About',
  description:
    'About Nikolas Iliopoulos, a full-stack software engineer, backend leaning, based in NYC.',
  path: '/about',
});

export default function AboutPage() {
  return <AboutSection />;
}
