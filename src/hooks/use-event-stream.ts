'use client'

import { useEffect, useEffectEvent } from "react";

interface UseEventStreamOptions {
    enabled?: boolean;
    onMessage?: (event: MessageEvent<string>) => void;
    withCredentials?: boolean;
}

export function useEventStream(url: string, options: UseEventStreamOptions = {}) {
    const { enabled = true, onMessage, withCredentials = false } = options;
    const handleMessage = useEffectEvent((event: MessageEvent<string>) => {
        onMessage?.(event);
    });

    useEffect(() => {
        if (!enabled) return;

        const source = new EventSource(url, { withCredentials });
        source.onmessage = (event) => {
            handleMessage(event);
        };

        return () => {
            source.close();
        };
    }, [enabled, url, handleMessage, withCredentials]);
}
