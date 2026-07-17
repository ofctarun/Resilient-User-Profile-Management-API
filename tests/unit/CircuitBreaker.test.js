const CircuitBreaker = require('../../src/utils/CircuitBreaker');

describe('CircuitBreaker', () => {
  let cb;

  beforeEach(() => {
    cb = new CircuitBreaker({ failureThreshold: 3, resetTimeoutMs: 100, halfOpenSuccessThreshold: 2 });
  });

  it('should execute successfully when CLOSED', async () => {
    const op = jest.fn().mockResolvedValue('success');
    const result = await cb.fire(op);
    expect(result).toBe('success');
    expect(cb.state).toBe('CLOSED');
  });

  it('should open after failure threshold is reached', async () => {
    const op = jest.fn().mockRejectedValue(new Error('fail'));
    
    await expect(cb.fire(op)).rejects.toThrow('fail');
    expect(cb.state).toBe('CLOSED');
    
    await expect(cb.fire(op)).rejects.toThrow('fail');
    expect(cb.state).toBe('CLOSED');
    
    await expect(cb.fire(op)).rejects.toThrow('fail');
    expect(cb.state).toBe('OPEN');
  });

  it('should throw immediately when OPEN', async () => {
    const op = jest.fn().mockRejectedValue(new Error('fail'));
    
    // Trip the breaker
    await expect(cb.fire(op)).rejects.toThrow();
    await expect(cb.fire(op)).rejects.toThrow();
    await expect(cb.fire(op)).rejects.toThrow();
    expect(cb.state).toBe('OPEN');

    const successOp = jest.fn().mockResolvedValue('success');
    await expect(cb.fire(successOp)).rejects.toThrow('Circuit Breaker is OPEN');
    expect(successOp).not.toHaveBeenCalled();
  });

  it('should transition to HALF-OPEN after timeout and to CLOSED after successes', async () => {
    const failOp = jest.fn().mockRejectedValue(new Error('fail'));
    
    // Trip the breaker
    await expect(cb.fire(failOp)).rejects.toThrow();
    await expect(cb.fire(failOp)).rejects.toThrow();
    await expect(cb.fire(failOp)).rejects.toThrow();
    expect(cb.state).toBe('OPEN');

    // Wait for timeout
    await new Promise(r => setTimeout(r, 110));

    const successOp = jest.fn().mockResolvedValue('success');
    
    // First successful call in HALF-OPEN
    const result1 = await cb.fire(successOp);
    expect(result1).toBe('success');
    expect(cb.state).toBe('HALF-OPEN');
    
    // Second successful call should close it
    const result2 = await cb.fire(successOp);
    expect(result2).toBe('success');
    expect(cb.state).toBe('CLOSED');
  });
});
