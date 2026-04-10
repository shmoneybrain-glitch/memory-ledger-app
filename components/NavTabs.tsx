'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
    { href: '/ledger', label: 'Ledger' },
    { href: '/timeline', label: 'Timeline' },
    { href: '/observatory', label: 'Observatory' },
    { href: '/vault', label: 'Vault' },
];

export default function NavTabs() {
    const pathname = usePathname();
    return (
        <nav className="flex gap-6 justify-center py-4 border-b border-[var(--border)]">
            {TABS.map((tab) => {
                const active = pathname.startsWith(tab.href);
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className="label-mark transition-colors"
                        style={{
                            color: active ? 'var(--accent-glow)' : 'var(--text-faint)',
                        }}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
}
