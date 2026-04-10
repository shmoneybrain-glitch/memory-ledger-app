import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Memory Ledger',
    description: 'A private archive of moments that return.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className="min-h-screen">{children}</body>
        </html>
    );
}
