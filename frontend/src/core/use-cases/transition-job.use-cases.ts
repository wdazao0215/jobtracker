import 'server-only';
import { HttpError } from '../api/http-client';
import type { JobsGateway, ScheduleJobInput } from '../api/jobs.gateway';
import type { ActionResult } from '../domain/job.types';

async function runTransition(
  operation: () => Promise<void>,
  fallbackMessage: string,
): Promise<ActionResult> {
  try {
    await operation();

    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof HttpError) {
      return { success: false, error: error.detail };
    }

    return { success: false, error: fallbackMessage };
  }
}

export interface ScheduleJobUseCase {
  execute(jobId: string, input: ScheduleJobInput): Promise<ActionResult>;
}

export interface StartJobUseCase {
  execute(jobId: string): Promise<ActionResult>;
}

export interface CancelJobUseCase {
  execute(jobId: string, reason: string): Promise<ActionResult>;
}

export interface AddJobPhotoUseCase {
  execute(
    jobId: string,
    url: string,
    caption: string | null,
  ): Promise<ActionResult>;
}

export function createScheduleJobUseCase(gateway: JobsGateway): ScheduleJobUseCase {
  return {
    execute: (jobId, input) =>
      runTransition(
        () => gateway.schedule(jobId, input),
        'Unable to schedule the job.',
      ),
  };
}

export function createStartJobUseCase(gateway: JobsGateway): StartJobUseCase {
  return {
    execute: (jobId) =>
      runTransition(() => gateway.start(jobId), 'Unable to start the job.'),
  };
}

export function createCancelJobUseCase(gateway: JobsGateway): CancelJobUseCase {
  return {
    execute: (jobId, reason) =>
      runTransition(
        () => gateway.cancel(jobId, reason),
        'Unable to cancel the job.',
      ),
  };
}

export function createAddJobPhotoUseCase(
  gateway: JobsGateway,
): AddJobPhotoUseCase {
  return {
    execute: (jobId, url, caption) =>
      runTransition(
        () => gateway.addPhoto(jobId, url, caption),
        'Unable to add the photo.',
      ),
  };
}
