import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createJobAction } from '@/app/jobs/actions';
import type { CreateJobField } from './create-job.reducer';
import { useCreateJob } from './use-create-job.hook';

vi.mock('@/app/jobs/actions', () => ({
  createJobAction: vi.fn(),
  completeJobAction: vi.fn(),
}));

const createJobActionMock = vi.mocked(createJobAction);

function fillValidForm(
  setField: (field: CreateJobField, value: string) => void,
): void {
  setField('title', 'Roof repair');
  setField('description', 'Replace shingles');
  setField('street', '1 Main St');
  setField('city', 'Austin');
  setField('state', 'TX');
  setField('zipCode', '78701');
  setField('latitude', '30.26');
  setField('longitude', '-97.74');
  setField('customerId', 'customer-1');
}

describe('useCreateJob', () => {
  beforeEach(() => {
    createJobActionMock.mockReset();
  });

  it('starts with an empty form', () => {
    const { result } = renderHook(() => useCreateJob());

    expect(result.current.values.title).toBe('');
    expect(result.current.errors).toEqual({});
    expect(result.current.isSubmitting).toBe(false);
  });

  it('updates fields through setField', () => {
    const { result } = renderHook(() => useCreateJob());

    act(() => {
      result.current.setField('title', 'Roof repair');
    });

    expect(result.current.values.title).toBe('Roof repair');
  });

  it('blocks submit and surfaces errors when validation fails', async () => {
    const { result } = renderHook(() => useCreateJob());

    await act(async () => {
      await result.current.submit();
    });

    expect(createJobActionMock).not.toHaveBeenCalled();
    expect(result.current.errors.title).toBe('Title is required.');
  });

  it('calls the server action with the form values', async () => {
    createJobActionMock.mockResolvedValue({
      success: true,
      data: { id: 'job-1' },
    });

    const { result } = renderHook(() => useCreateJob());

    act(() => {
      fillValidForm(result.current.setField);
    });

    await act(async () => {
      await result.current.submit();
    });

    expect(createJobActionMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        title: 'Roof repair',
        city: 'Austin',
        latitude: 30.26,
        longitude: -97.74,
      }),
    );
  });

  it('resets the form and notifies after a successful submit', async () => {
    createJobActionMock.mockResolvedValue({
      success: true,
      data: { id: 'job-1' },
    });

    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateJob(onCreated));

    act(() => {
      fillValidForm(result.current.setField);
    });

    await act(async () => {
      await result.current.submit();
    });

    await waitFor(() => {
      expect(result.current.values.title).toBe('');
    });
    expect(onCreated).toHaveBeenCalledOnce();
  });

  it('keeps the values and shows the error when the action fails', async () => {
    createJobActionMock.mockResolvedValue({
      success: false,
      error: 'Latitude is out of range.',
    });

    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateJob(onCreated));

    act(() => {
      fillValidForm(result.current.setField);
    });

    await act(async () => {
      await result.current.submit();
    });

    expect(result.current.submitError).toBe('Latitude is out of range.');
    expect(result.current.values.title).toBe('Roof repair');
    expect(result.current.isSubmitting).toBe(false);
    expect(onCreated).not.toHaveBeenCalled();
  });

  it('clears the submit error when a field changes', async () => {
    createJobActionMock.mockResolvedValue({ success: false, error: 'boom' });

    const { result } = renderHook(() => useCreateJob());

    act(() => {
      fillValidForm(result.current.setField);
    });

    await act(async () => {
      await result.current.submit();
    });

    act(() => {
      result.current.setField('title', 'Roof repair v2');
    });

    expect(result.current.submitError).toBeNull();
  });
});
