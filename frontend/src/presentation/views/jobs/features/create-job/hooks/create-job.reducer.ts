import type { CreateJobInput } from '@/core/domain/job.types';

export type CreateJobField = keyof CreateJobInput;

export type CreateJobErrors = Partial<Record<CreateJobField, string>>;

export interface CreateJobFormState {
  values: CreateJobInput;
  errors: CreateJobErrors;
  status: 'idle' | 'submitting';
  submitError: string | null;
}

export type CreateJobFormAction =
  | { type: 'FIELD_CHANGED'; field: CreateJobField; value: string }
  | { type: 'VALIDATION_FAILED'; errors: CreateJobErrors }
  | { type: 'SUBMIT_STARTED' }
  | { type: 'SUBMIT_FAILED'; error: string }
  | { type: 'SUBMIT_SUCCEEDED' }
  | { type: 'RESET' };

export const initialCreateJobState: CreateJobFormState = {
  values: {
    title: '',
    description: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    latitude: 0,
    longitude: 0,
    customerId: '',
  },
  errors: {},
  status: 'idle',
  submitError: null,
};

const NUMERIC_FIELDS: readonly CreateJobField[] = ['latitude', 'longitude'];

function parseValue(field: CreateJobField, value: string): string | number {
  if (!NUMERIC_FIELDS.includes(field)) {
    return value;
  }

  const parsed = Number.parseFloat(value);

  return Number.isNaN(parsed) ? 0 : parsed;
}

export function createJobReducer(
  state: CreateJobFormState,
  action: CreateJobFormAction,
): CreateJobFormState {
  switch (action.type) {
    case 'FIELD_CHANGED': {
      const remainingErrors = { ...state.errors };
      delete remainingErrors[action.field];

      return {
        ...state,
        values: {
          ...state.values,
          [action.field]: parseValue(action.field, action.value),
        },
        errors: remainingErrors,
        submitError: null,
      };
    }

    case 'VALIDATION_FAILED':
      return { ...state, errors: action.errors, status: 'idle' };

    case 'SUBMIT_STARTED':
      return { ...state, status: 'submitting', submitError: null, errors: {} };

    case 'SUBMIT_FAILED':
      return { ...state, status: 'idle', submitError: action.error };

    case 'SUBMIT_SUCCEEDED':
      return initialCreateJobState;

    case 'RESET':
      return initialCreateJobState;

    default:
      return state;
  }
}

export function validateCreateJob(values: CreateJobInput): CreateJobErrors {
  const errors: CreateJobErrors = {};

  if (values.title.trim() === '') {
    errors.title = 'Title is required.';
  }

  if (values.description.trim() === '') {
    errors.description = 'Description is required.';
  }

  if (values.street.trim() === '') {
    errors.street = 'Street is required.';
  }

  if (values.city.trim() === '') {
    errors.city = 'City is required.';
  }

  if (values.latitude < -90 || values.latitude > 90) {
    errors.latitude = 'Latitude must be between -90 and 90.';
  }

  if (values.longitude < -180 || values.longitude > 180) {
    errors.longitude = 'Longitude must be between -180 and 180.';
  }

  if (values.customerId.trim() === '') {
    errors.customerId = 'Customer is required.';
  }

  return errors;
}
