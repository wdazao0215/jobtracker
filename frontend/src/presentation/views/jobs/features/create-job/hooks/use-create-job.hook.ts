'use client';

import { useCallback, useReducer } from 'react';
import { createJobAction } from '@/app/jobs/actions';
import type { CreateJobInput } from '@/core/domain/job.types';
import {
  createJobReducer,
  initialCreateJobState,
  validateCreateJob,
  type CreateJobErrors,
  type CreateJobField,
} from './create-job.reducer';

export interface UseCreateJobResult {
  values: CreateJobInput;
  errors: CreateJobErrors;
  isSubmitting: boolean;
  submitError: string | null;
  setField: (field: CreateJobField, value: string) => void;
  submit: () => Promise<void>;
  reset: () => void;
}

export function useCreateJob(onCreated?: () => void): UseCreateJobResult {
  const [state, dispatch] = useReducer(createJobReducer, initialCreateJobState);

  const setField = useCallback((field: CreateJobField, value: string) => {
    dispatch({ type: 'FIELD_CHANGED', field, value });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const submit = useCallback(async () => {
    const errors = validateCreateJob(state.values);

    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'VALIDATION_FAILED', errors });
      return;
    }

    dispatch({ type: 'SUBMIT_STARTED' });

    const result = await createJobAction(state.values);

    if (!result.success) {
      dispatch({ type: 'SUBMIT_FAILED', error: result.error });
      return;
    }

    dispatch({ type: 'SUBMIT_SUCCEEDED' });
    onCreated?.();
  }, [state.values, onCreated]);

  return {
    values: state.values,
    errors: state.errors,
    isSubmitting: state.status === 'submitting',
    submitError: state.submitError,
    setField,
    submit,
    reset,
  };
}
