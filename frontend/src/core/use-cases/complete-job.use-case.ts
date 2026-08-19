import 'server-only';
import { HttpError } from '../api/http-client';
import type { JobsGateway } from '../api/jobs.gateway';
import type { ActionResult } from '../domain/job.types';

export interface CompleteJobUseCase {
  execute(jobId: string): Promise<ActionResult>;
}

export function createCompleteJobUseCase(
  gateway: JobsGateway,
): CompleteJobUseCase {
  return {
    async execute(jobId) {
      try {
        await gateway.complete(jobId);

        return { success: true, data: undefined };
      } catch (error) {
        if (error instanceof HttpError) {
          return { success: false, error: error.detail };
        }

        return { success: false, error: 'Unable to complete the job.' };
      }
    },
  };
}
