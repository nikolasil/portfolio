import WallOfFameSection from '@/components/sections/wall/WallOfFameSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Wall of Fame',
  description:
    'Read what others have left behind on the Wall of Fame and leave your own message.',
  path: '/wall',
});

export default function WallPage() {
  return <WallOfFameSection />;
}
