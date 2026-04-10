import { createClient } from '@/lib/supabase/server';
import type { Entry } from '@/lib/types';
import VaultChamber from '@/components/VaultChamber';

export default async function VaultPage() {
    const supabase = await createClient();
    const { data } = await supabase
        .from('entries')
        .select('*')
        .order('tally_number', { ascending: true });

    const entries: Entry[] = (data as Entry[]) ?? [];
    return (
        <div className="space-y-5">
            <div className="label-mark text-center">the apothecary vault</div>
            <VaultChamber entries={entries} />
        </div>
    );
}
