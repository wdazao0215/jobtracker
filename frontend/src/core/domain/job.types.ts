import type { JobStatus } from '@/shared/lib';

export interface JobPhoto {
  id: string;
  url: string;
  capturedAt: string;
  caption: string | null;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  status: JobStatus;
  scheduledDate: string | null;
  assigneeId: string | null;
  customerId: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  cancelledAt: string | null;
  cancellationReason: string | null;
  photos: JobPhoto[];
  photoCount: number;
}

export interface PagedList<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface JobFilters {
  searchTerm: string;
  status: JobStatus | null;
}

export interface AddPhotoInput {
  url: string;
  caption: string;
}

export interface CreateJobInput {
  title: string;
  description: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  customerId: string;
}

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
