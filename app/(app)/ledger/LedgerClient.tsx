'use client';

import { useState } from 'react';
import RecordModal from '@/components/RecordModal';

export default function LedgerClient() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button className="btn-primary w-full" onClick={() => setOpen(true)}>
                Record a moment
            </button>
            {open && <RecordModal onClose={() => setOpen(false)} />}
        </>
    );
}
