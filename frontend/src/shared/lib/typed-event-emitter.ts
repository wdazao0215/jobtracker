type Handler<Payload> = (payload: Payload) => void;

export interface TypedEventEmitter<Events extends object> {
  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void;
  off<K extends keyof Events>(event: K, handler: Handler<Events[K]>): void;
  emit<K extends keyof Events>(event: K, payload: Events[K]): void;
  listenerCount<K extends keyof Events>(event: K): number;
}

export function createTypedEventEmitter<
  Events extends object,
>(): TypedEventEmitter<Events> {
  const listeners: { [K in keyof Events]?: Set<Handler<Events[K]>> } = {};

  return {
    on(event, handler) {
      const handlersForEvent = (listeners[event] ??= new Set());
      handlersForEvent.add(handler);

      return () => {
        handlersForEvent.delete(handler);
      };
    },

    off(event, handler) {
      listeners[event]?.delete(handler);
    },

    emit(event, payload) {
      const handlersForEvent = listeners[event];

      if (handlersForEvent === undefined) {
        return;
      }

      for (const handler of [...handlersForEvent]) {
        handler(payload);
      }
    },

    listenerCount(event) {
      return listeners[event]?.size ?? 0;
    },
  };
}
