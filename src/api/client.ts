/**
 * Mock transport. Every API call goes through `mockRequest`, which simulates
 * network latency and (optionally) failures. Replace the bodies of the
 * functions in `src/api/*` with real HTTP calls when a backend exists —
 * screens only depend on their signatures.
 */
export const mockConfig = {
  minLatency: 400,
  maxLatency: 900,
  /** 0–1. Set to e.g. 0.3 (or 1) to exercise error and retry states. */
  failureRate: 0,
};

export function configureMock(patch: Partial<typeof mockConfig>) {
  Object.assign(mockConfig, patch);
}

export type ApiErrorCode = 'network' | 'validation' | 'auth' | 'not_found';

export class ApiError extends Error {
  code: ApiErrorCode;

  constructor(message: string, code: ApiErrorCode = 'validation') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export const NETWORK_ERROR_MESSAGE =
  'We couldn’t reach Care Your Home. Please check your connection and try again.';

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export async function mockRequest<T>(
  handler: () => T | Promise<T>,
  { failable = true }: { failable?: boolean } = {},
): Promise<T> {
  const { minLatency, maxLatency, failureRate } = mockConfig;
  const latency =
    minLatency + Math.random() * Math.max(maxLatency - minLatency, 0);
  if (latency > 0) {
    await wait(latency);
  }
  if (failable && Math.random() < failureRate) {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 'network');
  }
  return handler();
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return NETWORK_ERROR_MESSAGE;
}
