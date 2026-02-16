import type { Metadata } from 'next';
import { Nav } from './components/Nav/Nav';
import './globals.css';

export const metadata: Metadata = {
  title: 'Job Notification Tracker',
  description: 'Job Notification Tracker — KodNest Premium',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="pageShell">
          <Nav />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
