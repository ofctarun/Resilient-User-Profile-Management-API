require('dotenv').config();

module.exports = {
  port: process.env.PORT || 8080,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 27017,
    name: process.env.DB_NAME || 'user_profiles_db',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
  externalService: {
    url: process.env.EXTERNAL_SERVICE_URL || 'http://localhost:8081/enriched',
    timeoutMs: parseInt(process.env.EXTERNAL_SERVICE_TIMEOUT_MS, 10) || 1500,
  },
  circuitBreaker: {
    failureThreshold: parseInt(process.env.CIRCUIT_BREAKER_FAILURE_THRESHOLD, 10) || 5,
    resetTimeoutMs: parseInt(process.env.CIRCUIT_BREAKER_RESET_TIMEOUT_MS, 10) || 30000,
    halfOpenSuccessThreshold: parseInt(process.env.CIRCUIT_BREAKER_HALF_OPEN_SUCCESS_THRESHOLD, 10) || 2,
  },
  retry: {
    maxAttempts: parseInt(process.env.RETRY_MAX_ATTEMPTS, 10) || 3,
    baseDelayMs: parseInt(process.env.RETRY_BASE_DELAY_MS, 10) || 100,
  }
};
