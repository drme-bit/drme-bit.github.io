import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { SettingsProvider } from '@/app/providers/ThemeProvider';
import { ModalProvider } from '@/app/providers/ModalProvider';
import { ActivityProvider } from '@/app/providers/ActivityProvider';
import { NavProvider } from '@/app/providers/NavProvider';
import { WorkspaceProvider } from '@/app/providers/WorkspaceProvider';
import { IdeShell } from '@/widgets/ide-shell';
import Cursor from '@/shared/ui/Cursor/Cursor';
import { SmoothScrolling } from '@/widgets/smooth-scrolling/SmoothScrolling';
import { LoadingCurtain } from '@/features/loading';
import { PageTransitionProvider, TransitionLayer } from '@/features/transitions';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import 'lenis/dist/lenis.css';
import './tailwind.css';
import './globals.scss';

/* Geist: display + sans share the same grotesk, mono for code.
   Vercel discipline — weights 400/500/600 only, tight tracking via CSS. */
export const metadata: Metadata = {
  title: 'Dr.ME — Full-Stack Developer Portfolio',
  description:
    'Portfolio of Dr.ME — full-stack developer.',
  keywords: ['portfolio', 'developer', 'Dr.ME', 'drme', 'drme-bit', 'fullstack', 'backend', 'frontend'],
  authors: [{ name: 'Dr.ME' }],
  openGraph: {
    type: 'website',
    title: 'Dr.ME — Full-Stack Developer Portfolio',
    description: 'Portfolio showcasing projects, skills, and blog posts.',
    url: 'https://drme.me',
    siteName: 'Dr.ME Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dr.ME — Full-Stack Developer Portfolio',
    description: 'Portfolio showcasing projects, skills, and blog posts.',
  },
  metadataBase: new URL('https://drme.me'),
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Dr.ME',
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

const THEME_BOOT_SCRIPT = `(function(){try{var r=localStorage.getItem('settings'),s=r?JSON.parse(r):{},t=s.version===2&&s.theme?s.theme:'light',d=document.documentElement;d.classList.remove('light','cattpuchin','nord','dracula','solarized');if(t!=='dark')d.classList.add(t);}catch(e){document.documentElement.classList.add('light');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable}`}
        style={{ fontFamily: 'var(--font-geist-sans)' }}
        suppressHydrationWarning
      >
        <SettingsProvider>
          <ModalProvider>
            <ActivityProvider>
              <NavProvider>
                <WorkspaceProvider>
                  <PageTransitionProvider>
                    <IdeShell>
                      <LoadingCurtain />
                      <TransitionLayer />

                      <Analytics />
                      <SpeedInsights />
                      <SmoothScrolling>{children}</SmoothScrolling>
                    </IdeShell>
                    <Cursor />
                  </PageTransitionProvider>
                </WorkspaceProvider>
              </NavProvider>
            </ActivityProvider>
          </ModalProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
