import 'server-only';
import { HttpError } from '../api/http-client';
import type { JobsGateway } from '../api/jobs.gateway';
import type { ActionResult, CreateJobInput } from '../domain/job.types';

export interface CreateJobUseCase {
  execute(
    input: CreateJobInput & { organizationId: string },
  ): Promise<ActionResult<{ id: string }>>;
}

export function createCreateJobUseCase(gateway: JobsGateway): CreateJobUseCase {
  return {
    async execute(input) {
      try {
        const created = await gateway.create(input);

        return { success: true, data: created };
      } catch (error) {
        if (error instanceof HttpError) {
          return { success: false, error: error.detail };
        }

        return { success: false, error: 'Unable to create the job.' };
      }
    },
  };
}
