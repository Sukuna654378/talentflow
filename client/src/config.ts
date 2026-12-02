/**
 * TalentFlow Frontend Configuration
 * Single source of truth for API and Socket endpoints.
 * Import from here — never hardcode URLs in components.
 */
export const API_BASE_URL = 'http://localhost:5000/api';
export const SOCKET_URL = 'http://localhost:5000';

// Public static file server — no auth required for PDFs and documents
export const STORAGE_URL = 'http://localhost:5000/storage/docs';
