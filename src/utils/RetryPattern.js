class RetryPattern {
  /**
   * Executes a given async operation with exponential backoff retries.
   * @param {Function} operation - Async function to execute.
   * @param {number} maxAttempts - Maximum number of attempts (including initial).
   * @param {number} baseDelayMs - Initial delay before retrying.
   */
  static async execute(operation, maxAttempts = 3, baseDelayMs = 100) {
    let attempt = 1;

    while (attempt <= maxAttempts) {
      try {
        return await operation();
      } catch (error) {
        if (attempt >= maxAttempts) {
          throw error; // Re-throw the last error if max attempts reached
        }

        const delayMs = baseDelayMs * Math.pow(2, attempt - 1);
        console.log(`[RetryPattern] Operation failed. Retrying in ${delayMs}ms (Attempt ${attempt + 1} of ${maxAttempts}). Error: ${error.message}`);
        
        await new Promise(resolve => setTimeout(resolve, delayMs));
        attempt++;
      }
    }
  }
}

module.exports = RetryPattern;
