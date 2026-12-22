import ContactSection from '@/components/sections/contact/ContactSection';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Get in touch with Nikolas Iliopoulos.',
  path: '/contact',
});

export default function ContactPage() {
  return <ContactSection />;
}
