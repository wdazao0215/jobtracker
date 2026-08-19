import { describe, expect, it } from 'vitest';
import { getJobSummary, transitionJob, type JobState } from './job-state';

const scheduledDate = new Date('2026-03-01T09:00:00Z');
const startedAt = new Date('2026-03-01T09:15:00Z');
const completedAt = new Date('2026-03-01T14:30:00Z');

const draft: Extract<JobState, { status: 'Draft' }> = { status: 'Draft' };

const scheduled: Extract<JobState, { status: 'Scheduled' }> = {
  status: 'Scheduled',
  scheduledDate,
  assigneeId: 'crew-1',
};

const inProgress: Extract<JobState, { status: 'InProgress' }> = {
  status: 'InProgress',
  startedAt,
  assigneeId: 'crew-1',
  photos: ['before.jpg'],
};

describe('transitionJob', () => {
  it('moves Draft to Scheduled', () => {
    const next = transitionJob(draft, {
      type: 'SCHEDULE',
      scheduledDate,
      assigneeId: 'crew-1',
    });

    expect(next).toEqual({ status: 'Scheduled', scheduledDate, assigneeId: 'crew-1' });
  });

  it('moves Scheduled to InProgress carrying the assignee over', () => {
    const next = transitionJob(scheduled, { type: 'START', startedAt });

    expect(next).toEqual({
      status: 'InProgress',
      startedAt,
      assigneeId: 'crew-1',
      photos: [],
    });
  });

  it('moves InProgress to Completed preserving photos and start time', () => {
    const next = transitionJob(inProgress, {
      type: 'COMPLETE',
      completedAt,
      signatureUrl: 'https://cdn/sign.png',
    });

    expect(next).toEqual({
      status: 'Completed',
      startedAt,
      completedAt,
      assigneeId: 'crew-1',
      photos: ['before.jpg'],
      signatureUrl: 'https://cdn/sign.png',
    });
  });

  it('cancels from Scheduled', () => {
    const next = transitionJob(scheduled, {
      type: 'CANCEL',
      cancelledAt: completedAt,
      reason: 'weather',
    });

    expect(next).toEqual({
      status: 'Cancelled',
      cancelledAt: completedAt,
      reason: 'weather',
    });
  });

  it('cancels from InProgress', () => {
    const next = transitionJob(inProgress, {
      type: 'CANCEL',
      cancelledAt: completedAt,
      reason: 'customer request',
    });

    expect(next.status).toBe('Cancelled');
  });
});

describe('getJobSummary', () => {
  it('handles every state', () => {
    expect(getJobSummary({ status: 'Draft' })).toBe('Draft with no notes');
    expect(getJobSummary({ status: 'Draft', notes: 'call first' })).toBe(
      'Draft: call first',
    );
    expect(getJobSummary(scheduled)).toContain('Scheduled for');
    expect(getJobSummary(inProgress)).toContain('1 photo(s)');
    expect(
      getJobSummary({
        status: 'Completed',
        startedAt,
        completedAt,
        assigneeId: 'crew-1',
        photos: [],
        signatureUrl: 'https://cdn/sign.png',
      }),
    ).toContain('Completed on');
    expect(
      getJobSummary({
        status: 'Cancelled',
        cancelledAt: completedAt,
        reason: 'weather',
      }),
    ).toContain('weather');
  });
});
