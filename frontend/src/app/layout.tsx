import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SCFS - Supply Chain Fraud System',
  description: 'AI & Blockchain powered Fraud Detection in Supply Chain',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
