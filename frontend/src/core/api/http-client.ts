import 'server-only';
import { API_BASE_URL } from '../config';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(detail);
    this.name = 'HttpError';
  }
}

interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: { property: string; message: string }[];
}

function isProblemDetails(value: unknown): value is ProblemDetails {
  return typeof value === 'object' && value !== null;
}

async function readError(response: Response): Promise<string> {
  const contentType = response.headers.get('content-type') ?? '';

  if (!contentType.includes('json')) {
    return response.statusText;
  }

  const body: unknown = await response.json();

  if (!isProblemDetails(body)) {
    return response.statusText;
  }

  if (body.errors && body.errors.length > 0) {
    return body.errors.map((error) => error.message).join(' ');
  }

  return body.detail ?? body.title ?? response.statusText;
}

export async function httpRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new HttpError(response.status, await readError(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
