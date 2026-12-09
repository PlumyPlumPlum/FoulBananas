import { useState } from 'react';

export default function Poster({ title, url, eager = false }: {
    title: string; url: string | null; eager?: boolean;
}) {
    const [failed, setFailed] = useState<string | null>(null);
    return (
        <div className="fb-poster">
            {url && failed !== url ? (
                <img src={url} alt={`${title} poster`} loading={eager ? 'eager' : 'lazy'}
                    decoding="async" onError={() => setFailed(url)} />
            ) : (
                <div className="fb-poster-fallback" role="img" aria-label={`No poster available for ${title}`}>
                    <span className="fb-fallback-mark" aria-hidden="true">FB</span>
                    <span>{title}</span>
                    <small>Poster unavailable</small>
                </div>
            )}
        </div>
    );
}
