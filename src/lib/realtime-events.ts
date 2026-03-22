type Listener = (payload: string) => void;

type ChannelRegistry = Map<string, Set<Listener>>;

declare global {
    var __vargasRealtimeChannels: ChannelRegistry | undefined;
}

const channels = globalThis.__vargasRealtimeChannels ?? new Map<string, Set<Listener>>();

if (!globalThis.__vargasRealtimeChannels) {
    globalThis.__vargasRealtimeChannels = channels;
}

export function subscribeToChannel(channel: string, listener: Listener) {
    const listeners = channels.get(channel) ?? new Set<Listener>();
    listeners.add(listener);
    channels.set(channel, listeners);

    return () => {
        const current = channels.get(channel);
        if (!current) return;

        current.delete(listener);
        if (current.size === 0) {
            channels.delete(channel);
        }
    };
}

export function publishToChannel(channel: string, payload?: unknown) {
    const listeners = channels.get(channel);
    if (!listeners || listeners.size === 0) return;

    const serialized = JSON.stringify({
        channel,
        ts: Date.now(),
        payload: payload ?? null
    });

    for (const listener of listeners) {
        listener(serialized);
    }
}
