import { describe, expect, it } from 'vitest';
import {
  createJobReducer,
  initialCreateJobState,
  validateCreateJob,
  type CreateJobFormState,
} from './create-job.reducer';

describe('createJobReducer', () => {
  it('updates a text field', () => {
    const next = createJobReducer(initialCreateJobState, {
      type: 'FIELD_CHANGED',
      field: 'title',
      value: 'Roof repair',
    });

    expect(next.values.title).toBe('Roof repair');
  });

  it('parses numeric fields', () => {
    const next = createJobReducer(initialCreateJobState, {
      type: 'FIELD_CHANGED',
      field: 'latitude',
      value: '30.26',
    });

    expect(next.values.latitude).toBe(30.26);
  });

  it('falls back to zero when a numeric field is not a number', () => {
    const next = createJobReducer(initialCreateJobState, {
      type: 'FIELD_CHANGED',
      field: 'longitude',
      value: 'abc',
    });

    expect(next.values.longitude).toBe(0);
  });

  it('clears the error of the edited field only', () => {
    const withErrors: CreateJobFormState = {
      ...initialCreateJobState,
      errors: { title: 'Title is required.', city: 'City is required.' },
    };

    const next = createJobReducer(withErrors, {
      type: 'FIELD_CHANGED',
      field: 'title',
      value: 'Roof repair',
    });

    expect(next.errors.title).toBeUndefined();
    expect(next.errors.city).toBe('City is required.');
  });

  it('marks the form as submitting and clears previous errors', () => {
    const next = createJobReducer(
      { ...initialCreateJobState, submitError: 'boom' },
      { type: 'SUBMIT_STARTED' },
    );

    expect(next.status).toBe('submitting');
    expect(next.submitError).toBeNull();
  });

  it('stores the submit error and stops submitting', () => {
    const submitting = createJobReducer(initialCreateJobState, {
      type: 'SUBMIT_STARTED',
    });

    const next = createJobReducer(submitting, {
      type: 'SUBMIT_FAILED',
      error: 'Title is required.',
    });

    expect(next.status).toBe('idle');
    expect(next.submitError).toBe('Title is required.');
  });

  it('resets the form after a successful submit', () => {
    const dirty = createJobReducer(initialCreateJobState, {
      type: 'FIELD_CHANGED',
      field: 'title',
      value: 'Roof repair',
    });

    const next = createJobReducer(dirty, { type: 'SUBMIT_SUCCEEDED' });

    expect(next).toEqual(initialCreateJobState);
  });
});

describe('validateCreateJob', () => {
  const validValues = {
    title: 'Roof repair',
    description: 'Replace shingles',
    street: '1 Main St',
    city: 'Austin',
    state: 'TX',
    zipCode: '78701',
    latitude: 30.26,
    longitude: -97.74,
    customerId: 'customer-1',
  };

  it('accepts valid input', () => {
    expect(validateCreateJob(validValues)).toEqual({});
  });

  it('rejects blank required fields', () => {
    const errors = validateCreateJob({ ...validValues, title: '   ' });

    expect(errors.title).toBe('Title is required.');
  });

  it('rejects out-of-range coordinates', () => {
    const errors = validateCreateJob({
      ...validValues,
      latitude: 999,
      longitude: -200,
    });

    expect(errors.latitude).toContain('-90');
    expect(errors.longitude).toContain('-180');
  });

  it('accepts the coordinate boundaries', () => {
    const errors = validateCreateJob({
      ...validValues,
      latitude: 90,
      longitude: -180,
    });

    expect(errors.latitude).toBeUndefined();
    expect(errors.longitude).toBeUndefined();
  });
});
