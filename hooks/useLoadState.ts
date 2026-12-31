import { useCallback, useState } from 'react';

/**
 * State of content that loads in an effect: put `attempt` in its dependencies, call `setHasError(true)`
 * when it fails, and give `retry` to <LoadError>.
 */
export function useLoadState() {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const retry = useCallback(() => {
        setHasError(false);
        setIsLoading(true);
        setAttempt(n => n + 1);
    }, []);
    return { isLoading, setIsLoading, hasError, setHasError, attempt, retry };
}
