const RetryPattern = require('../../src/utils/RetryPattern');

describe('RetryPattern', () => {
  it('should resolve immediately if operation succeeds', async () => {
    const mockOp = jest.fn().mockResolvedValue('success');
    const result = await RetryPattern.execute(mockOp, 3, 10);
    expect(result).toBe('success');
    expect(mockOp).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and resolve if successful on subsequent attempt', async () => {
    let attempts = 0;
    const mockOp = jest.fn().mockImplementation(async () => {
      attempts++;
      if (attempts < 3) throw new Error('Failed');
      return 'success';
    });

    const result = await RetryPattern.execute(mockOp, 3, 10);
    expect(result).toBe('success');
    expect(mockOp).toHaveBeenCalledTimes(3);
  });

  it('should throw error if max attempts reached', async () => {
    const mockOp = jest.fn().mockRejectedValue(new Error('Always fails'));
    
    await expect(RetryPattern.execute(mockOp, 3, 10)).rejects.toThrow('Always fails');
    expect(mockOp).toHaveBeenCalledTimes(3);
  });
});
