import 'server-only';
import type { JobsGateway, SearchJobsParams } from '../api/jobs.gateway';
import type { Job, PagedList } from '../domain/job.types';

export interface SearchJobsUseCase {
  execute(params: SearchJobsParams): Promise<PagedList<Job>>;
}

export function createSearchJobsUseCase(
  gateway: JobsGateway,
): SearchJobsUseCase {
  return {
    execute: (params) => gateway.search(params),
  };
}
