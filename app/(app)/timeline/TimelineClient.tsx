'use client';

import { useMemo, useState } from 'react';
import type { Entry } from '@/lib/types';
import { TRIGGERS } from '@/lib/types';
import EntryCard from '@/components/EntryCard';

export default function TimelineClient({ entries }: { entries: Entry[] }) {
    const [q, setQ] = useState('');
    const [trigger, setTrigger] = useState<string>('');

    const filtered = useMemo(() => {
        return entries.filter((e) => {
            if (trigger && e.trigger !== trigger) return false;
            if (q && !e.note.toLowerCase().includes(q.toLowerCase())) return false;
            return true;
        });
    }, [entries, q, trigger]);

    return (
        <div className="space-y-5">
            <div className="grid grid-cols-[1fr_auto] gap-3">
                <input
                    type="search"
                    placeholder="Search notes..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
                <select
                    value={trigger}
                    onChange={(e) => setTrigger(e.target.value)}
                    style={{ width: 'auto', minWidth: 140 }}
                >
                    <option value="">all triggers</option>
                    {TRIGGERS.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                {filtered.length === 0 ? (
                    <div className="text-center py-10 label-mark">no moments</div>
                ) : (
                    filtered.map((e) => <EntryCard key={e.id} entry={e} />)
                )}
            </div>
        </div>
    );
}
