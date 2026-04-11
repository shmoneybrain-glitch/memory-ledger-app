import { createClient } from '@/lib/supabase/server';
import type { Entry } from '@/lib/types';
import EntryCard from '@/components/EntryCard';
import LedgerClient from './LedgerClient';
import LoadError from '@/components/LoadError';
import { withMediaUrls } from '@/lib/media';

export const dynamic = 'force-dynamic';

export default async function LedgerPage() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('entries')
        .select('*')
        .order('created_at_iso', { ascending: false });

    if (error) {
        return <LoadError detail={error.message} />;
    }

    const raw: Entry[] = (data as Entry[]) ?? [];
    const list = await withMediaUrls(supabase, raw);
    const total = list.length;

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = list.filter((e) => new Date(e.created_at_iso) >= weekAgo).length;
    const today = list.filter((e) => {
        const d = new Date(e.created_at_iso);
        return d.toDateString() === now.toDateString();
    }).length;
    const avg =
        total > 0
            ? (list.reduce((s, e) => s + e.intensity, 0) / total).toFixed(1)
            : '—';

    const latest = list[0];

    return (
        <div className="space-y-8">
            <section className="card text-center py-10">
                <div className="label-mark mb-3">total tally</div>
                <div
                    className="text-6xl"
                    style={{ color: 'var(--accent-glow)', fontWeight: 300 }}
                >
                    {total}
                </div>
                <div className="label-mark mt-3">moments recorded</div>
            </section>

            <section className="grid grid-cols-3 gap-3">
                <div className="card text-center py-4">
                    <div className="label-mark mb-1">today</div>
                    <div className="text-2xl" style={{ color: 'var(--accent-glow)' }}>
                        {today}
                    </div>
                </div>
                <div className="card text-center py-4">
                    <div className="label-mark mb-1">this week</div>
                    <div className="text-2xl" style={{ color: 'var(--accent-glow)' }}>
                        {thisWeek}
                    </div>
                </div>
                <div className="card text-center py-4">
                    <div className="label-mark mb-1">avg intensity</div>
                    <div className="text-2xl" style={{ color: 'var(--accent-glow)' }}>
                        {avg}
                    </div>
                </div>
            </section>

            <LedgerClient />

            {latest && (
                <section>
                    <div className="label-mark mb-3">latest</div>
                    <EntryCard entry={latest} />
                </section>
            )}
        </div>
    );
}
