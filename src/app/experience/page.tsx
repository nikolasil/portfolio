import ExperienceSection from '@/components/sections/experience/ExperienceSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Experience',
  description:
    'Professional software engineering experience of Nikolas Iliopoulos.',
  path: '/experience',
});

export default function ExperiencePage() {
  return <ExperienceSection />;
}
