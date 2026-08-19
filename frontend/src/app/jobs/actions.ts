'use server';

import { revalidatePath } from 'next/cache';
import { DEFAULT_ORGANIZATION_ID } from '@/core/config';
import { getContainer } from '@/core/di/container';
import type { ActionResult, CreateJobInput } from '@/core/domain/job.types';

export async function createJobAction(
  input: CreateJobInput,
): Promise<ActionResult<{ id: string }>> {
  const result = await getContainer().createJob.execute({
    ...input,
    organizationId: DEFAULT_ORGANIZATION_ID,
  });

  if (result.success) {
    revalidatePath('/jobs');
  }

  return result;
}

export async function scheduleJobAction(
  jobId: string,
  scheduledDate: string,
  assigneeId: string,
): Promise<ActionResult> {
  const result = await getContainer().scheduleJob.execute(jobId, {
    scheduledDate,
    assigneeId,
  });

  if (result.success) {
    revalidatePath('/jobs');
  }

  return result;
}

export async function startJobAction(jobId: string): Promise<ActionResult> {
  const result = await getContainer().startJob.execute(jobId);

  if (result.success) {
    revalidatePath('/jobs');
  }

  return result;
}

export async function completeJobAction(jobId: string): Promise<ActionResult> {
  const result = await getContainer().completeJob.execute(jobId);

  if (result.success) {
    revalidatePath('/jobs');
  }

  return result;
}

export async function cancelJobAction(
  jobId: string,
  reason: string,
): Promise<ActionResult> {
  const result = await getContainer().cancelJob.execute(jobId, reason);

  if (result.success) {
    revalidatePath('/jobs');
  }

  return result;
}

export async function addJobPhotoAction(
  jobId: string,
  url: string,
  caption: string | null,
): Promise<ActionResult> {
  const result = await getContainer().addJobPhoto.execute(jobId, url, caption);

  if (result.success) {
    revalidatePath('/jobs');
  }

  return result;
}
