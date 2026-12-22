import PortfolioSection from '@/components/sections/portfolio/PortfolioSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Portfolio',
  description:
    'Software projects by Nikolas Iliopoulos.',
  path: '/portfolio',
});

export default function PortfolioPage() {
  return <PortfolioSection />;
}
