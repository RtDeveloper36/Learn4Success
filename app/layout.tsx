import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { withBase } from '@/lib/base';
/* Fonts are self-hosted from npm (@fontsource) and bundled at build time: same-origin files,
   so receipts and posters rendered with html-to-image can embed them without CORS problems. */
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource-variable/noto-sans-devanagari/wght.css';
import './globals.css';
import './hub.css';
import { LangDom } from '@/components/LangDom';
import { APP_THEME_KEY } from '@/lib/client/theme';

const title = 'Learn 4 Success Library';
const description =
  'Learn 4 Success 24×7 Self-Study Library: fixed seats, fees and attendance for students and the owner, plus a free Study Hub with formulas, quizzes and speed maths.';

export const metadata: Metadata = {
  // SITE_URL = the public origin (e.g. https://learn4success.com); Netlify sets URL automatically
  metadataBase: new URL(process.env.SITE_URL ?? process.env.URL ?? 'http://localhost:3000'),
  title,
  description,
  applicationName: 'L4S Library',
  manifest: withBase('/manifest.webmanifest'),
  icons: {
    icon: [{ url: withBase('/favicon-32.png'), sizes: '32x32', type: 'image/png' }],
    apple: [{ url: withBase('/apple-touch-icon.png'), sizes: '180x180' }],
  },
  openGraph: {
    title,
    description,
    type: 'website',
    siteName: 'Learn 4 Success Library',
    images: [{ url: withBase('/og-image.png'), width: 1200, height: 630, alt: 'Learn 4 Success 24×7 Self-Study Library seal' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [withBase('/og-image.png')] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0A0A0A',
};

/** Applies the saved owner/student app theme before first paint to avoid a light/dark flash. */
const themeScript = `(function(){try{var t=localStorage.getItem('${APP_THEME_KEY}')||'dark';var l=t==='light'||(t==='system'&&matchMedia('(prefers-color-scheme: light)').matches);if(l)document.documentElement.setAttribute('data-app-theme','light');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Script id="app-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        {children}
        <LangDom />
      </body>
    </html>
  );
}
