import { describe, expectTypeOf, it } from 'vitest';
import {
  transitionJob,
  type ActionFor,
  type JobState,
  type JobStatus,
} from './job-state';

type Draft = Extract<JobState, { status: 'Draft' }>;
type Scheduled = Extract<JobState, { status: 'Scheduled' }>;
type InProgress = Extract<JobState, { status: 'InProgress' }>;
type Completed = Extract<JobState, { status: 'Completed' }>;
type Cancelled = Extract<JobState, { status: 'Cancelled' }>;

const draft: Draft = { status: 'Draft' };

const scheduled: Scheduled = {
  status: 'Scheduled',
  scheduledDate: new Date(),
  assigneeId: 'crew-1',
};

const inProgress: InProgress = {
  status: 'InProgress',
  startedAt: new Date(),
  assigneeId: 'crew-1',
  photos: [],
};

const completed: Completed = {
  status: 'Completed',
  startedAt: new Date(),
  completedAt: new Date(),
  assigneeId: 'crew-1',
  photos: [],
  signatureUrl: 'https://cdn/sign.png',
};

const cancelled: Cancelled = {
  status: 'Cancelled',
  cancelledAt: new Date(),
  reason: 'weather',
};

const scheduleAction = {
  type: 'SCHEDULE',
  scheduledDate: new Date(),
  assigneeId: 'crew-1',
} as const;

const startAction = { type: 'START', startedAt: new Date() } as const;

const completeAction = {
  type: 'COMPLETE',
  completedAt: new Date(),
  signatureUrl: 'https://cdn/sign.png',
} as const;

const cancelAction = {
  type: 'CANCEL',
  cancelledAt: new Date(),
  reason: 'weather',
} as const;

describe('JobState types', () => {
  it('derives the status union from the state union', () => {
    expectTypeOf<JobStatus>().toEqualTypeOf<
      'Draft' | 'Scheduled' | 'InProgress' | 'Completed' | 'Cancelled'
    >();
  });

  it('allows only SCHEDULE from Draft', () => {
    expectTypeOf<ActionFor<Draft>['type']>().toEqualTypeOf<'SCHEDULE'>();

    transitionJob(draft, scheduleAction);

    // @ts-expect-error a Draft job cannot be started
    transitionJob(draft, startAction);

    // @ts-expect-error a Draft job cannot be completed
    transitionJob(draft, completeAction);

    // @ts-expect-error a Draft job cannot be cancelled
    transitionJob(draft, cancelAction);
  });

  it('allows START and CANCEL from Scheduled', () => {
    expectTypeOf<ActionFor<Scheduled>['type']>().toEqualTypeOf<
      'START' | 'CANCEL'
    >();

    transitionJob(scheduled, startAction);
    transitionJob(scheduled, cancelAction);

    // @ts-expect-error cannot complete a job that never started
    transitionJob(scheduled, completeAction);
  });

  it('allows COMPLETE and CANCEL from InProgress', () => {
    expectTypeOf<ActionFor<InProgress>['type']>().toEqualTypeOf<
      'COMPLETE' | 'CANCEL'
    >();

    transitionJob(inProgress, completeAction);
    transitionJob(inProgress, cancelAction);

    // @ts-expect-error cannot re-schedule a job already in progress
    transitionJob(inProgress, scheduleAction);
  });

  it('makes Completed terminal', () => {
    expectTypeOf<ActionFor<Completed>>().toEqualTypeOf<never>();

    // @ts-expect-error no action is valid on a completed job
    transitionJob(completed, cancelAction);

    // @ts-expect-error no action is valid on a completed job
    transitionJob(completed, startAction);
  });

  it('makes Cancelled terminal', () => {
    expectTypeOf<ActionFor<Cancelled>>().toEqualTypeOf<never>();

    // @ts-expect-error no action is valid on a cancelled job
    transitionJob(cancelled, startAction);
  });

  it('keeps state data attached to its own variant', () => {
    // @ts-expect-error a Draft carries no assignee
    const invalidDraft: Draft = { status: 'Draft', assigneeId: 'crew-1' };
    void invalidDraft;

    // @ts-expect-error a Completed job requires a signature
    const incomplete: Completed = {
      status: 'Completed',
      startedAt: new Date(),
      completedAt: new Date(),
      assigneeId: 'crew-1',
      photos: [],
    };
    void incomplete;
  });
});
