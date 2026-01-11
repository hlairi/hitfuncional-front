// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  TIMEOUT: 30000, // 30 seconds (increased for large file uploads)
  RETRY_ATTEMPTS: 2,
  RETRY_DELAY: 1000, // 1 second
};

// API Endpoints
export const API_ENDPOINTS = {
  PROGRESS: '/api/progress',
  WEIGHT: '/api/weight',
  TRAINING_SESSIONS: '/api/training-sessions',
  PROGRESS_SUMMARY: '/api/progress/summary',
  AUTH_LOGIN: '/api/auth/login',
  AUTH_REFRESH: '/api/auth/refresh',
  HEALTH: '/health',
} as const;

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet.',
  TIMEOUT_ERROR: 'La solicitud tardó demasiado. Intenta de nuevo.',
  AUTH_ERROR: 'Sesión expirada. Inicia sesión nuevamente.',
  SERVER_ERROR: 'Error del servidor. Intenta más tarde.',
  UNKNOWN_ERROR: 'Error desconocido. Intenta de nuevo.',
} as const; 