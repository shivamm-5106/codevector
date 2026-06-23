import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CodeVector - Products',
  description: 'Browse 200,000 products',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
