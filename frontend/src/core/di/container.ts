import 'server-only';
import { crewGateway } from '../api/crew.gateway';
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
  createSearchCrewUseCase,
  type SearchCrewUseCase,
} from '../use-cases/search-crew.use-case';
import {
  createSearchJobsUseCase,
  type SearchJobsUseCase,
} from '../use-cases/search-jobs.use-case';
import {
  createAddJobPhotoUseCase,
  createCancelJobUseCase,
  createScheduleJobUseCase,
  createStartJobUseCase,
  type AddJobPhotoUseCase,
  type CancelJobUseCase,
  type ScheduleJobUseCase,
  type StartJobUseCase,
} from '../use-cases/transition-job.use-cases';

export interface Container {
  readonly searchJobs: SearchJobsUseCase;
  readonly createJob: CreateJobUseCase;
  readonly completeJob: CompleteJobUseCase;
  readonly searchCustomers: SearchCustomersUseCase;
  readonly searchCrew: SearchCrewUseCase;
  readonly scheduleJob: ScheduleJobUseCase;
  readonly startJob: StartJobUseCase;
  readonly cancelJob: CancelJobUseCase;
  readonly addJobPhoto: AddJobPhotoUseCase;
}

let container: Container | undefined;

export function getContainer(): Container {
  container ??= {
    searchJobs: createSearchJobsUseCase(jobsGateway),
    createJob: createCreateJobUseCase(jobsGateway),
    completeJob: createCompleteJobUseCase(jobsGateway),
    searchCustomers: createSearchCustomersUseCase(customersGateway),
    searchCrew: createSearchCrewUseCase(crewGateway),
    scheduleJob: createScheduleJobUseCase(jobsGateway),
    startJob: createStartJobUseCase(jobsGateway),
    cancelJob: createCancelJobUseCase(jobsGateway),
    addJobPhoto: createAddJobPhotoUseCase(jobsGateway),
  };

  return container;
}
