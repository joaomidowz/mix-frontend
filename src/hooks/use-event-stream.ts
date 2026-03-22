'use client'

import { useEffect, useEffectEvent } from "react";

interface UseEventStreamOptions {
    enabled?: boolean;
    onMessage?: (event: MessageEvent<string>) => void;
}

export function useEventStream(url: string, options: UseEventStreamOptions = {}) {
    const { enabled = true, onMessage } = options;
    const handleMessage = useEffectEvent((event: MessageEvent<string>) => {
        onMessage?.(event);
    });

    useEffect(() => {
        if (!enabled) return;

        const source = new EventSource(url);

        if (onMessage) {
            source.onmessage = (event) => {
                handleMessage(event);
            };
        }

        return () => {
            source.close();
        };
    }, [enabled, onMessage, url]);
}
