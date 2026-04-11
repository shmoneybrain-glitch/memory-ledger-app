export default function Loading() {
    return (
        <div className="card text-center py-14 space-y-3">
            <div
                className="label-mark"
                style={{ color: 'var(--text-dim)' }}
                aria-live="polite"
            >
                Loading your ledger…
            </div>
            <div
                className="text-[10px]"
                style={{ color: 'var(--text-faint)', letterSpacing: '1.5px' }}
            >
                gathering your moments
            </div>
        </div>
    );
}
