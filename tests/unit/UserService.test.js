const UserService = require('../../src/services/UserService');

describe('UserService', () => {
  let userService;
  let mockUnitOfWork;
  let mockRepo;
  let mockEnrichmentClient;

  beforeEach(() => {
    mockRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockUnitOfWork = {
      startTransaction: jest.fn(),
      commit: jest.fn(),
      rollback: jest.fn(),
      getUserRepository: jest.fn().mockReturnValue(mockRepo)
    };

    userService = new UserService(mockUnitOfWork);
  });

  describe('createUser', () => {
    it('should successfully create a user', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue({ id: '1', name: 'Test', email: 'test@example.com' });

      const result = await userService.createUser({ name: 'Test', email: 'test@example.com' });
      
      expect(mockUnitOfWork.startTransaction).toHaveBeenCalled();
      expect(mockRepo.create).toHaveBeenCalled();
      expect(mockUnitOfWork.commit).toHaveBeenCalled();
      expect(result.name).toBe('Test');
    });

    it('should throw error if email exists', async () => {
      mockRepo.findByEmail.mockResolvedValue({ id: '2' });

      await expect(userService.createUser({ name: 'Test', email: 'test@example.com' }))
        .rejects.toThrow('User with this email already exists');
      
      expect(mockUnitOfWork.rollback).toHaveBeenCalled();
    });
  });

  // Additional tests for other methods...
});
