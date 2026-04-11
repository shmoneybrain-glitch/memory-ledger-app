export default function LoadError({
    title = 'We could not load your ledger',
    detail,
}: {
    title?: string;
    detail?: string | null;
}) {
    return (
        <div className="card text-center py-10 space-y-3">
            <div className="label-mark">{title}</div>
            <div
                className="text-xs"
                style={{ color: 'var(--text-dim)', maxWidth: 380, margin: '0 auto' }}
            >
                Your records are safe in the cloud. This view could not reach them
                just now. Please refresh the page in a moment.
            </div>
            {detail && (
                <div
                    className="text-[10px] mt-2"
                    style={{ color: 'var(--text-faint)', fontFamily: 'monospace' }}
                >
                    {detail}
                </div>
            )}
        </div>
    );
}
