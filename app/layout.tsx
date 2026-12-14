import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import './globals.css';

export const metadata: Metadata = {
  title: 'صلّحلي — صيانة أجهزة بضمان مكتوب',
  description:
    'صلّحلي: فني موثّق يستلم جهازك من باب البيت في أسيوط، فحص وسعر قبل أي شغل، صور قبل وبعد، وضمان مكتوب 3 شهور.',
  applicationName: 'صلّحلي',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8fa' },
    { media: '(prefers-color-scheme: dark)', color: '#121a24' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const themeScript = `
(function(){
  try {
    var stored = localStorage.getItem('slh-theme');
    var dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var t = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    document.cookie = 'slh-theme=' + t + '; path=/; max-age=31536000; samesite=lax';
  } catch (e) { document.documentElement.dataset.theme = 'light'; }
})();
`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const stored = store.get('slh-theme')?.value;
  const theme = stored === 'dark' ? 'dark' : 'light';
  return (
    <html lang="ar" dir="rtl" data-theme={theme} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
