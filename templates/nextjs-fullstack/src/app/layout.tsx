import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Next.js Fullstack Template',
  description: 'A Harness-engineered Next.js fullstack application',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
