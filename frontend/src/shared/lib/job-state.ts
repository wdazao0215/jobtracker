export type JobState =
  | { status: 'Draft'; notes?: string }
  | { status: 'Scheduled'; scheduledDate: Date; assigneeId: string }
  | {
      status: 'InProgress';
      startedAt: Date;
      assigneeId: string;
      photos: string[];
    }
  | {
      status: 'Completed';
      startedAt: Date;
      completedAt: Date;
      assigneeId: string;
      photos: string[];
      signatureUrl: string;
    }
  | { status: 'Cancelled'; cancelledAt: Date; reason: string };

export type JobStatus = JobState['status'];

export type JobAction =
  | { type: 'SCHEDULE'; scheduledDate: Date; assigneeId: string }
  | { type: 'START'; startedAt: Date }
  | { type: 'COMPLETE'; completedAt: Date; signatureUrl: string }
  | { type: 'CANCEL'; cancelledAt: Date; reason: string };

type AllowedActions = {
  Draft: 'SCHEDULE';
  Scheduled: 'START' | 'CANCEL';
  InProgress: 'COMPLETE' | 'CANCEL';
  Completed: never;
  Cancelled: never;
};

export type ActionFor<S extends JobState> = Extract<
  JobAction,
  { type: AllowedActions[S['status']] }
>;

export function transitionJob<S extends JobState>(
  current: S,
  action: ActionFor<S>,
): JobState {
  return applyTransition(current, action);
}

function applyTransition(current: JobState, action: JobAction): JobState {
  switch (action.type) {
    case 'SCHEDULE':
      return {
        status: 'Scheduled',
        scheduledDate: action.scheduledDate,
        assigneeId: action.assigneeId,
      };

    case 'START':
      if (current.status !== 'Scheduled') {
        throw new Error(`Cannot start a job in state ${current.status}`);
      }

      return {
        status: 'InProgress',
        startedAt: action.startedAt,
        assigneeId: current.assigneeId,
        photos: [],
      };

    case 'COMPLETE':
      if (current.status !== 'InProgress') {
        throw new Error(`Cannot complete a job in state ${current.status}`);
      }

      return {
        status: 'Completed',
        startedAt: current.startedAt,
        completedAt: action.completedAt,
        assigneeId: current.assigneeId,
        photos: current.photos,
        signatureUrl: action.signatureUrl,
      };

    case 'CANCEL':
      return {
        status: 'Cancelled',
        cancelledAt: action.cancelledAt,
        reason: action.reason,
      };

    default:
      return assertNever(action);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unhandled variant: ${JSON.stringify(value)}`);
}

export function getJobSummary(state: JobState): string {
  switch (state.status) {
    case 'Draft':
      return state.notes ? `Draft: ${state.notes}` : 'Draft with no notes';

    case 'Scheduled':
      return `Scheduled for ${state.scheduledDate.toISOString()} (assignee ${state.assigneeId})`;

    case 'InProgress':
      return `In progress since ${state.startedAt.toISOString()}, ${state.photos.length} photo(s)`;

    case 'Completed':
      return `Completed on ${state.completedAt.toISOString()}, signed at ${state.signatureUrl}`;

    case 'Cancelled':
      return `Cancelled on ${state.cancelledAt.toISOString()}: ${state.reason}`;

    default:
      return assertNever(state);
  }
}
