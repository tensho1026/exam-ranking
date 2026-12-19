import { createApiClient } from '@exam-ranking/api-client';

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
export const api = createApiClient(baseUrl);
