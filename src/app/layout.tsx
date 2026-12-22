import type { Metadata } from 'next';
import { Fira_Code } from 'next/font/google';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import Navbar from '@/components/navbar/NavBar';
import StarDotsBackground from '@/components/StarDotsBackground';
import WallPopup from '@/components/WallPopup';
import HiringModal from '@/components/HiringModal';
import { ThemeRegistry } from '@/lib/ThemeProvider';
import {
  DEFAULT_TITLE,
  DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  socialMetadata,
} from '@/lib/seo';

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-fira-code',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  ...socialMetadata(DEFAULT_TITLE, DESCRIPTION),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={firaCode.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <AppRouterCacheProvider>
          <ThemeRegistry>
            <Navbar />
            <StarDotsBackground />
            <HiringModal />
            <main id="main" tabIndex={-1}>
              {children}
            </main>
            <WallPopup />
          </ThemeRegistry>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
