import { describe, expect, it, vi } from 'vitest';
import { createTypedEventEmitter } from './typed-event-emitter';

interface JobEvents {
  'job:created': { jobId: string; title: string };
  'job:completed': { jobId: string; completedAt: Date };
  'filters:cleared': undefined;
}

describe('createTypedEventEmitter', () => {
  it('delivers the payload to subscribed handlers', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const handler = vi.fn();

    emitter.on('job:created', handler);
    emitter.emit('job:created', { jobId: '1', title: 'Roof repair' });

    expect(handler).toHaveBeenCalledExactlyOnceWith({
      jobId: '1',
      title: 'Roof repair',
    });
  });

  it('only notifies handlers of the emitted event', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const created = vi.fn();
    const completed = vi.fn();

    emitter.on('job:created', created);
    emitter.on('job:completed', completed);
    emitter.emit('job:completed', { jobId: '1', completedAt: new Date() });

    expect(created).not.toHaveBeenCalled();
    expect(completed).toHaveBeenCalledOnce();
  });

  it('stops notifying after off()', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const handler = vi.fn();

    emitter.on('job:created', handler);
    emitter.off('job:created', handler);
    emitter.emit('job:created', { jobId: '1', title: 'x' });

    expect(handler).not.toHaveBeenCalled();
  });

  it('returns an unsubscribe function from on()', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const handler = vi.fn();

    const unsubscribe = emitter.on('job:created', handler);
    unsubscribe();
    emitter.emit('job:created', { jobId: '1', title: 'x' });

    expect(handler).not.toHaveBeenCalled();
    expect(emitter.listenerCount('job:created')).toBe(0);
  });

  it('supports several handlers for the same event', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const first = vi.fn();
    const second = vi.fn();

    emitter.on('job:created', first);
    emitter.on('job:created', second);
    emitter.emit('job:created', { jobId: '1', title: 'x' });

    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
    expect(emitter.listenerCount('job:created')).toBe(2);
  });

  it('tolerates a handler unsubscribing itself during dispatch', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const second = vi.fn();

    const unsubscribeFirst = emitter.on('job:created', () => {
      unsubscribeFirst();
    });
    emitter.on('job:created', second);

    expect(() =>
      emitter.emit('job:created', { jobId: '1', title: 'x' }),
    ).not.toThrow();
    expect(second).toHaveBeenCalledOnce();
  });

  it('ignores emits with no subscribers', () => {
    const emitter = createTypedEventEmitter<JobEvents>();

    expect(() => emitter.emit('filters:cleared', undefined)).not.toThrow();
  });
});
