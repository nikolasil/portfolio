import EducationSection from '@/components/sections/education/EducationSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Education',
  description:
    'Education of Nikolas Iliopoulos, including a BSc in Computer Science from the National and Kapodistrian University of Athens.',
  path: '/education',
});

export default function EducationPage() {
  return <EducationSection />;
}
