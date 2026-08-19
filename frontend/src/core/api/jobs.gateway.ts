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

export interface ScheduleJobInput {
  scheduledDate: string;
  assigneeId: string;
}

export interface JobsGateway {
  search(params: SearchJobsParams): Promise<PagedList<Job>>;
  create(
    input: CreateJobInput & { organizationId: string },
  ): Promise<{ id: string }>;
  schedule(jobId: string, input: ScheduleJobInput): Promise<void>;
  start(jobId: string): Promise<void>;
  complete(jobId: string): Promise<void>;
  cancel(jobId: string, reason: string): Promise<void>;
  addPhoto(jobId: string, url: string, caption: string | null): Promise<void>;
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

  async schedule(jobId, input) {
    await httpRequest<void>(`/api/jobs/${jobId}/schedule`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async start(jobId) {
    await httpRequest<void>(`/api/jobs/${jobId}/start`, { method: 'POST' });
  },

  async complete(jobId) {
    await httpRequest<void>(`/api/jobs/${jobId}/complete`, { method: 'POST' });
  },

  async cancel(jobId, reason) {
    await httpRequest<void>(`/api/jobs/${jobId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async addPhoto(jobId, url, caption) {
    await httpRequest<void>(`/api/jobs/${jobId}/photos`, {
      method: 'POST',
      body: JSON.stringify({ url, caption, capturedAt: new Date().toISOString() }),
    });
  },
};
