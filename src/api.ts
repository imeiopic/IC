/**
 * API module - Central point for API calls.
 * The Firebase backend is intentionally disabled for this build.
 */

export async function apiCall(endpoint: string, options?: RequestInit) {
  const response = await fetch(endpoint, options);
  if (!response.ok) {
    throw new ApiError(`API error: ${response.statusText}`, response.status);
  }
  return response.json();
}

export class ApiError extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function callFirebaseFunction(_name: string, data?: unknown) {
  console.warn(`[Firebase] ${_name} is disabled in this build.`);
  return data ?? null;
}

export async function apiFetch(endpoint: string, options?: RequestInit) {
  return apiCall(endpoint, options);
}

export default {
  apiCall,
  callFirebaseFunction,
  apiFetch,
  ApiError,
};
