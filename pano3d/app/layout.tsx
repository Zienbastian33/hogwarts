import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pano3D',
  description: 'Generate 360 equirectangular panoramas from prompts or images and view them as interactive 3D scenes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-neutral-950 text-neutral-100 min-h-screen">{children}</body>
    </html>
  );
}
