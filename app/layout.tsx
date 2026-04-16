import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from './components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Hostel Meal System',
  description: 'Production-ready hostel meal and expense management system.',
};

import NavVisibilityWrapper from './components/NavVisibilityWrapper';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased selection:bg-indigo-100 selection:text-indigo-900`}>
        <NavVisibilityWrapper>
          <Navbar />
        </NavVisibilityWrapper>
        {children}
      </body>
    </html>
  );
}
