import NavTabs from '@/components/NavTabs';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    return (
        <div className="min-h-screen">
            <header className="pt-10 pb-4 text-center">
                <div className="brand-mark text-[var(--accent-glow)]">Memory Ledger</div>
                <div className="label-mark mt-1">private archive</div>
            </header>
            <NavTabs />
            <main className="max-w-[560px] mx-auto px-5 py-10">{children}</main>
            <footer className="max-w-[560px] mx-auto px-5 pb-10 flex justify-between items-center">
                <div className="label-mark">{user?.email}</div>
                <form action="/auth/signout" method="post">
                    <button type="submit" className="btn-ghost">
                        Sign out
                    </button>
                </form>
            </footer>
        </div>
    );
}
