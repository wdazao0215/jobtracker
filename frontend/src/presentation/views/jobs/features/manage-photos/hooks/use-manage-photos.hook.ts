'use client';

import { useCallback, useState } from 'react';
import { addJobPhotoAction } from '@/app/jobs/actions';
import type { Job, JobPhoto } from '@/core/domain/job.types';
import {
  useJobsStore,
  useVisibleJobs,
} from '../../../stores/jobs-store-provider';

export interface UseManagePhotosResult {
  job: Job | null;
  url: string;
  caption: string;
  isSubmitting: boolean;
  error: string | null;
  open: (job: Job) => void;
  close: () => void;
  setUrl: (url: string) => void;
  setCaption: (caption: string) => void;
  submit: () => Promise<void>;
}

export function useManagePhotos(): UseManagePhotosResult {
  const applyOptimisticPhoto = useJobsStore(
    (state) => state.applyOptimisticPhoto,
  );
  const restore = useJobsStore((state) => state.restore);
  const jobs = useVisibleJobs();

  const [jobId, setJobId] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const job = jobId === null ? null : (jobs.find((item) => item.id === jobId) ?? null);

  const open = useCallback((target: Job) => {
    setJobId(target.id);
    setUrl('');
    setCaption('');
    setError(null);
  }, []);

  const close = useCallback(() => {
    setJobId(null);
    setUrl('');
    setCaption('');
    setError(null);
  }, []);

  const submit = useCallback(async () => {
    if (jobId === null) {
      return;
    }

    if (url.trim() === '') {
      setError('A photo URL is required.');
      return;
    }

    const trimmedUrl = url.trim();
    const trimmedCaption = caption.trim();

    const optimisticPhoto: JobPhoto = {
      id: `optimistic-${Date.now()}`,
      url: trimmedUrl,
      capturedAt: new Date().toISOString(),
      caption: trimmedCaption === '' ? null : trimmedCaption,
    };

    const snapshot = applyOptimisticPhoto(jobId, optimisticPhoto);

    setIsSubmitting(true);
    setError(null);

    const result = await addJobPhotoAction(
      jobId,
      trimmedUrl,
      trimmedCaption === '' ? null : trimmedCaption,
    );

    setIsSubmitting(false);

    if (!result.success) {
      restore(snapshot);
      setError(result.error);
      return;
    }

    setUrl('');
    setCaption('');
  }, [jobId, url, caption, applyOptimisticPhoto, restore]);

  return {
    job,
    url,
    caption,
    isSubmitting,
    error,
    open,
    close,
    setUrl,
    setCaption,
    submit,
  };
}
