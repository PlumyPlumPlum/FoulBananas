import { useEffect, useState } from 'react';

type Result<T> = { data: T; error?: never } | { error: string; data?: never };

// A shared request lifecycle for the catalogue and details page.
export function useRequest<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
    const [attempt, setAttempt] = useState(0);
    const requestKey = `${key}:${attempt}`;
    const [completed, setCompleted] = useState<{ key: string; result: Result<T> } | null>(null);
    const [slowKey, setSlowKey] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        const timer = window.setTimeout(() => setSlowKey(requestKey), 8000);
        load(controller.signal)
            .then(data => {
                if (!controller.signal.aborted) setCompleted({ key: requestKey, result: { data } });
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    setCompleted({ key: requestKey, result: {
                        error: error instanceof Error ? error.message : 'Something went wrong.'
                    } });
                }
            })
            .finally(() => window.clearTimeout(timer));
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [requestKey, load]);

    const result = completed?.key === requestKey ? completed.result : null;
    return { data: result?.data, error: result?.error, loading: !result,
        slow: !result && slowKey === requestKey, retry: () => setAttempt(n => n + 1) };
}
