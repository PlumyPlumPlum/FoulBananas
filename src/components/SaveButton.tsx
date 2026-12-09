export default function SaveButton({ title, saved, onToggle, removeMode = false }: {
    title: string; saved: boolean; onToggle: () => void; removeMode?: boolean;
}) {
    return (
        <button type="button" className={`fb-save ${saved ? 'is-saved' : ''}`} onClick={onToggle}
            title={saved ? 'Remove from watchlist' : 'Save to watchlist'} aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${title}${saved ? ' from watchlist' : ' to watchlist'}`}>
            <svg width="17" height="19" viewBox="0 0 20 24" aria-hidden="true" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                <path d="M4 2h12a1 1 0 0 1 1 1v18l-7-4-7 4V3a1 1 0 0 1 1-1z" />
            </svg>
            {saved ? removeMode ? 'Remove' : 'Saved' : 'Save'}
        </button>
    );
}
