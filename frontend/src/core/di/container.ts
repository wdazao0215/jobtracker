import 'server-only';
import { customersGateway } from '../api/customers.gateway';
import { jobsGateway } from '../api/jobs.gateway';
import {
  createCompleteJobUseCase,
  type CompleteJobUseCase,
} from '../use-cases/complete-job.use-case';
import {
  createCreateJobUseCase,
  type CreateJobUseCase,
} from '../use-cases/create-job.use-case';
import {
  createSearchCustomersUseCase,
  type SearchCustomersUseCase,
} from '../use-cases/search-customers.use-case';
import {
  createSearchJobsUseCase,
  type SearchJobsUseCase,
} from '../use-cases/search-jobs.use-case';

export interface Container {
  readonly searchJobs: SearchJobsUseCase;
  readonly createJob: CreateJobUseCase;
  readonly completeJob: CompleteJobUseCase;
  readonly searchCustomers: SearchCustomersUseCase;
}

let container: Container | undefined;

export function getContainer(): Container {
  container ??= {
    searchJobs: createSearchJobsUseCase(jobsGateway),
    createJob: createCreateJobUseCase(jobsGateway),
    completeJob: createCompleteJobUseCase(jobsGateway),
    searchCustomers: createSearchCustomersUseCase(customersGateway),
  };

  return container;
}
