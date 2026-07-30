import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ZypZap — Search Exercise',
  description: 'Frontend live exercise',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
