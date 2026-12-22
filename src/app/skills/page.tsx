import SkillsSection from '@/components/sections/skills/SkillsSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Skills',
  description:
    'Technical skills of Nikolas Iliopoulos, full-stack software engineer.',
  path: '/skills',
});

export default function SkillsPage() {
  return <SkillsSection />;
}
