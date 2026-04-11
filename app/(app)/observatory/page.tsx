import { createClient } from '@/lib/supabase/server';
import type { Entry } from '@/lib/types';
import LoadError from '@/components/LoadError';

export const dynamic = 'force-dynamic';

export default async function ObservatoryPage() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('entries')
        .select('*')
        .order('created_at_iso', { ascending: false });

    if (error) {
        return <LoadError title="The observatory could not load" detail={error.message} />;
    }

    const entries: Entry[] = (data as Entry[]) ?? [];
    const total = entries.length;

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = entries.filter((e) => new Date(e.created_at_iso) >= weekAgo).length;

    const avg =
        total > 0
            ? (entries.reduce((s, e) => s + e.intensity, 0) / total).toFixed(2)
            : '—';

    // Peak hour
    const hourCounts = new Array(24).fill(0);
    entries.forEach((e) => {
        const h = new Date(e.created_at_iso).getHours();
        hourCounts[h]++;
    });
    const peakHour =
        total > 0 ? hourCounts.indexOf(Math.max(...hourCounts)) : null;

    // Trigger counts
    const triggerCounts: Record<string, number> = {};
    entries.forEach((e) => {
        const t = e.trigger || 'none';
        triggerCounts[t] = (triggerCounts[t] ?? 0) + 1;
    });
    const maxTrigger = Math.max(1, ...Object.values(triggerCounts));
    const sortedTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]);

    return (
        <div className="space-y-8">
            <section className="grid grid-cols-2 gap-3">
                <Stat label="total" value={total} />
                <Stat label="this week" value={thisWeek} />
                <Stat label="avg intensity" value={avg} />
                <Stat
                    label="peak hour"
                    value={peakHour !== null ? `${peakHour}:00` : '—'}
                />
            </section>

            <section>
                <div className="label-mark mb-3">triggers</div>
                <div className="card space-y-2">
                    {sortedTriggers.length === 0 && (
                        <div className="label-mark">no data</div>
                    )}
                    {sortedTriggers.map(([name, count]) => (
                        <div key={name}>
                            <div className="flex justify-between text-xs mb-1">
                                <span style={{ color: 'var(--text-dim)' }}>{name}</span>
                                <span style={{ color: 'var(--accent-glow)' }}>
                                    {count}
                                </span>
                            </div>
                            <div
                                className="h-1"
                                style={{ background: 'var(--bg-inset)' }}
                            >
                                <div
                                    className="h-1"
                                    style={{
                                        background: 'var(--accent)',
                                        width: `${(count / maxTrigger) * 100}%`,
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="card text-center py-5">
            <div className="label-mark mb-2">{label}</div>
            <div className="text-3xl" style={{ color: 'var(--accent-glow)' }}>
                {value}
            </div>
        </div>
    );
}
