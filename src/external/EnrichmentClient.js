const axios = require('axios');
const config = require('../../config');
const RetryPattern = require('../utils/RetryPattern');
const CircuitBreaker = require('../utils/CircuitBreaker');

class EnrichmentClient {
  constructor() {
    this.circuitBreaker = new CircuitBreaker({
      failureThreshold: config.circuitBreaker.failureThreshold,
      resetTimeoutMs: config.circuitBreaker.resetTimeoutMs,
      halfOpenSuccessThreshold: config.circuitBreaker.halfOpenSuccessThreshold
    });
  }

  async getEnrichmentData(userId) {
    const operation = async () => {
      // Use retry within the circuit breaker operation
      return await RetryPattern.execute(async () => {
        const response = await axios.get(config.externalService.url, {
          params: { userId },
          timeout: config.externalService.timeoutMs
        });
        return response.data;
      }, config.retry.maxAttempts, config.retry.baseDelayMs);
    };

    return await this.circuitBreaker.fire(operation);
  }
}

// Export as a singleton instance so state is shared across requests
module.exports = new EnrichmentClient();
