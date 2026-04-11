import { createClient } from '@/lib/supabase/server';
import type { Entry } from '@/lib/types';
import VaultChamber from '@/components/VaultChamber';
import LoadError from '@/components/LoadError';

export const dynamic = 'force-dynamic';

export default async function VaultPage() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('entries')
        .select('*')
        .order('tally_number', { ascending: true });

    if (error) {
        return (
            <div className="space-y-5">
                <div className="label-mark text-center">the apothecary vault</div>
                <LoadError title="The vault could not be opened" detail={error.message} />
            </div>
        );
    }

    const entries: Entry[] = (data as Entry[]) ?? [];
    return (
        <div className="space-y-5">
            <div className="label-mark text-center">the apothecary vault</div>
            <VaultChamber entries={entries} />
        </div>
    );
}
