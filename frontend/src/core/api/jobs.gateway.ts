import 'server-only';
import type { JobStatus } from '@/shared/lib';
import type { CreateJobInput, Job, PagedList } from '../domain/job.types';
import { httpRequest } from './http-client';

export interface SearchJobsParams {
  organizationId: string;
  searchTerm?: string;
  status?: JobStatus | null;
  page?: number;
  pageSize?: number;
}

export interface JobsGateway {
  search(params: SearchJobsParams): Promise<PagedList<Job>>;
  create(
    input: CreateJobInput & { organizationId: string },
  ): Promise<{ id: string }>;
  complete(jobId: string): Promise<void>;
}

export const jobsGateway: JobsGateway = {
  async search({ organizationId, searchTerm, status, page = 1, pageSize = 20 }) {
    const query = new URLSearchParams({
      organizationId,
      page: String(page),
      pageSize: String(pageSize),
    });

    if (searchTerm) {
      query.set('searchTerm', searchTerm);
    }

    if (status) {
      query.set('status', status);
    }

    return httpRequest<PagedList<Job>>(`/api/jobs?${query.toString()}`);
  },

  async create(input) {
    return httpRequest<{ id: string }>('/api/jobs', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async complete(jobId) {
    await httpRequest<void>(`/api/jobs/${jobId}/complete`, { method: 'POST' });
  },
};
