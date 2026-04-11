'use client';

import { useState } from 'react';
import RecordModal from '@/components/RecordModal';
import MarkIt from '@/components/MarkIt';
import { createClient } from '@/lib/supabase/client';

export default function LedgerClient() {
    const [open, setOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [exportNote, setExportNote] = useState<string | null>(null);

    async function exportData() {
        if (exporting) return;
        setExporting(true);
        setExportNote(null);
        const supabase = createClient();
        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) throw new Error('Your session has expired. Please sign in again.');

            const { data, error } = await supabase
                .from('entries')
                .select('*')
                .eq('user_id', user.id)
                .order('tally_number', { ascending: true });
            if (error) throw new Error(error.message);

            const payload = {
                source: 'memory-ledger',
                exported_at: new Date().toISOString(),
                user_email: user.email ?? null,
                user_id: user.id,
                entry_count: data?.length ?? 0,
                entries: data ?? [],
                note:
                    'Media files are referenced by storage path only. They remain in your private Supabase bucket and are not included in this export.',
            };

            const blob = new Blob([JSON.stringify(payload, null, 2)], {
                type: 'application/json',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            a.href = url;
            a.download = `memory-ledger-${stamp}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            setExportNote(`Exported ${payload.entry_count} moments`);
            setTimeout(() => setExportNote(null), 2200);
        } catch (err: unknown) {
            setExportNote(err instanceof Error ? err.message : 'Export failed');
        } finally {
            setExporting(false);
        }
    }

    return (
        <>
            <button className="btn-primary w-full" onClick={() => setOpen(true)}>
                Record a moment
            </button>
            <MarkIt />
            <button
                type="button"
                onClick={exportData}
                disabled={exporting}
                className="w-full mt-3 px-4 py-3 text-[10px] uppercase tracking-[1.8px] border transition-colors"
                style={{
                    background: 'transparent',
                    borderColor: 'var(--border)',
                    color: 'var(--text-dim)',
                    fontFamily:
                        '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
                }}
                aria-label="Export your data as JSON"
            >
                {exporting ? 'Preparing…' : 'Export my data'}
            </button>
            {exportNote && (
                <div
                    className="text-[10px] mt-2 text-center"
                    style={{ color: 'var(--text-faint)' }}
                    role="status"
                    aria-live="polite"
                >
                    {exportNote}
                </div>
            )}
            {open && <RecordModal onClose={() => setOpen(false)} />}
        </>
    );
}
