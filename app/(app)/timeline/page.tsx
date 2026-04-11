import { createClient } from '@/lib/supabase/server';
import type { Entry } from '@/lib/types';
import TimelineClient from './TimelineClient';
import LoadError from '@/components/LoadError';

export const dynamic = 'force-dynamic';

export default async function TimelinePage() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('entries')
        .select('*')
        .order('created_at_iso', { ascending: false });

    if (error) {
        return <LoadError detail={error.message} />;
    }

    const entries: Entry[] = (data as Entry[]) ?? [];
    return <TimelineClient entries={entries} />;
}
