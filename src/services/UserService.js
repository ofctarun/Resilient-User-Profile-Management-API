const { v4: uuidv4 } = require('uuid');
const enrichmentClient = require('../external/EnrichmentClient');

class UserService {
  constructor(unitOfWork) {
    this.unitOfWork = unitOfWork;
  }

  async createUser(userData) {
    await this.unitOfWork.startTransaction();
    try {
      const repo = this.unitOfWork.getUserRepository();
      
      const existingUser = await repo.findByEmail(userData.email);
      if (existingUser) {
        const error = new Error('User with this email already exists');
        error.code = 'EMAIL_DUPLICATE';
        error.status = 409;
        throw error;
      }

      const userToCreate = {
        _id: uuidv4(),
        ...userData
      };

      const createdUser = await repo.create(userToCreate);
      await this.unitOfWork.commit();
      return createdUser;
    } catch (error) {
      await this.unitOfWork.rollback();
      throw error;
    }
  }

  async getUserById(id) {
    const repo = this.unitOfWork.getUserRepository();
    const user = await repo.findById(id);
    if (!user) {
      const error = new Error('User not found');
      error.code = 'RESOURCE_NOT_FOUND';
      error.status = 404;
      throw error;
    }
    return user;
  }

  async updateUser(id, updates) {
    await this.unitOfWork.startTransaction();
    try {
      const repo = this.unitOfWork.getUserRepository();
      const updatedUser = await repo.update(id, updates);
      
      if (!updatedUser) {
        const error = new Error('User not found');
        error.code = 'RESOURCE_NOT_FOUND';
        error.status = 404;
        throw error;
      }
      
      await this.unitOfWork.commit();
      return updatedUser;
    } catch (error) {
      await this.unitOfWork.rollback();
      throw error;
    }
  }

  async deleteUser(id) {
    await this.unitOfWork.startTransaction();
    try {
      const repo = this.unitOfWork.getUserRepository();
      const isDeleted = await repo.delete(id);
      
      if (!isDeleted) {
        const error = new Error('User not found');
        error.code = 'RESOURCE_NOT_FOUND';
        error.status = 404;
        throw error;
      }

      await this.unitOfWork.commit();
      return true;
    } catch (error) {
      await this.unitOfWork.rollback();
      throw error;
    }
  }

  async getEnrichedUser(id) {
    const user = await this.getUserById(id);
    
    let enrichedData = null;
    let enrichedDataStatus = 'available';
    let message = 'Enrichment successful';

    try {
      enrichedData = await enrichmentClient.getEnrichmentData(id);
    } catch (error) {
      console.error(`Failed to get enrichment data for user ${id}:`, error.message);
      enrichedDataStatus = 'unavailable';
      message = 'Failed to enrich user data due to external service unavailability.';
    }

    // Convert Mongoose doc to JSON object safely
    const userObj = user.toJSON();

    return {
      ...userObj,
      enrichedDataStatus,
      enrichmentMessage: message,
      recentActivity: enrichedData ? enrichedData.recentActivity : null,
      loyaltyScore: enrichedData ? enrichedData.loyaltyScore : null
    };
  }
}

module.exports = UserService;
