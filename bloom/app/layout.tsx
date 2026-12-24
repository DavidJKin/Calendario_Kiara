import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-600.css';
import './globals.css';
import '../public/bloom.css';
import '../public/final-film.css';

export const metadata: Metadata = {
  title: 'DavidJ — Flores para Kiara',
  description: 'Una colección floral hecha con cariño para Kiara.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><head>
    <link rel="preload" as="image" href="./flowers/roses.webp" />
    <link rel="preload" as="image" href="./flowers/peony.webp" />
    <link rel="preload" as="image" href="./flowers/tulip.webp" />
    <link rel="preload" as="image" href="./flowers/bud-0.webp" />
  </head><body>{children}</body></html>;
}
