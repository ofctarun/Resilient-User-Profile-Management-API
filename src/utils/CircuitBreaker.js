class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 5;
    this.resetTimeoutMs = options.resetTimeoutMs || 30000;
    this.halfOpenSuccessThreshold = options.halfOpenSuccessThreshold || 2;
    
    this.state = 'CLOSED'; // 'CLOSED', 'OPEN', 'HALF-OPEN'
    this.failureCount = 0;
    this.successCount = 0;
    this.nextAttempt = Date.now();
  }

  async fire(operation) {
    if (this.state === 'OPEN') {
      if (Date.now() > this.nextAttempt) {
        console.log(`[CircuitBreaker] State changing from OPEN to HALF-OPEN`);
        this.state = 'HALF-OPEN';
      } else {
        throw new Error('Circuit Breaker is OPEN');
      }
    }

    try {
      const response = await operation();
      return this.onSuccess(response);
    } catch (error) {
      return this.onFailure(error);
    }
  }

  onSuccess(response) {
    this.failureCount = 0; // Reset failures on success

    if (this.state === 'HALF-OPEN') {
      this.successCount++;
      if (this.successCount >= this.halfOpenSuccessThreshold) {
        console.log(`[CircuitBreaker] State changing from HALF-OPEN to CLOSED`);
        this.state = 'CLOSED';
        this.successCount = 0;
      }
    }

    return response;
  }

  onFailure(error) {
    this.failureCount++;

    if (this.state === 'HALF-OPEN' || this.failureCount >= this.failureThreshold) {
      if (this.state !== 'OPEN') {
        console.log(`[CircuitBreaker] State changing from ${this.state} to OPEN`);
      }
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.resetTimeoutMs;
    }

    throw error;
  }
}

module.exports = CircuitBreaker;
