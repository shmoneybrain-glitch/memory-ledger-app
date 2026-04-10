import { createClient } from '@/lib/supabase/server';
import type { Entry } from '@/lib/types';
import TimelineClient from './TimelineClient';

export default async function TimelinePage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from('entries')
        .select('*')
        .order('created_at_iso', { ascending: false });

    const entries: Entry[] = (data as Entry[]) ?? [];
    return <TimelineClient entries={entries} />;
}
