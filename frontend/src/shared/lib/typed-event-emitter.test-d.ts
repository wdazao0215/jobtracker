import { describe, expectTypeOf, it } from 'vitest';
import { createTypedEventEmitter } from './typed-event-emitter';

interface JobEvents {
  'job:created': { jobId: string; title: string };
  'job:completed': { jobId: string; completedAt: Date };
}

describe('TypedEventEmitter types', () => {
  it('infers the handler payload from the event name', () => {
    const emitter = createTypedEventEmitter<JobEvents>();

    emitter.on('job:created', (payload) => {
      expectTypeOf(payload).toEqualTypeOf<{ jobId: string; title: string }>();
    });
  });

  it('rejects a payload that does not match the event', () => {
    const emitter = createTypedEventEmitter<JobEvents>();

    emitter.emit('job:created', { jobId: '1', title: 'Roof repair' });

    // @ts-expect-error 'completedAt' does not belong to job:created
    emitter.emit('job:created', { jobId: '1', completedAt: new Date() });

    // @ts-expect-error missing 'title'
    emitter.emit('job:created', { jobId: '1' });
  });

  it('rejects unknown event names', () => {
    const emitter = createTypedEventEmitter<JobEvents>();

    // @ts-expect-error no such event
    emitter.on('job:deleted', () => {});
  });

  it('returns an unsubscribe function', () => {
    const emitter = createTypedEventEmitter<JobEvents>();
    const unsubscribe = emitter.on('job:created', () => {});

    expectTypeOf(unsubscribe).toEqualTypeOf<() => void>();
  });
});
