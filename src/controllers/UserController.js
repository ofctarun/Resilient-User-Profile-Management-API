const MongoUnitOfWork = require('../repositories/impl/MongoUnitOfWork');
const UserService = require('../services/UserService');

class UserController {
  constructor() {
    // Instantiate dependencies here for simplicity, though Dependency Injection is better
    const unitOfWork = new MongoUnitOfWork();
    this.userService = new UserService(unitOfWork);
    
    // Bind methods
    this.createUser = this.createUser.bind(this);
    this.getUser = this.getUser.bind(this);
    this.updateUser = this.updateUser.bind(this);
    this.deleteUser = this.deleteUser.bind(this);
    this.getEnrichedUser = this.getEnrichedUser.bind(this);
  }

  async createUser(req, res, next) {
    try {
      const user = await this.userService.createUser(req.body);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }

  async getUser(req, res, next) {
    try {
      const user = await this.userService.getUserById(req.params.id);
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req, res, next) {
    try {
      const user = await this.userService.updateUser(req.params.id, req.body);
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req, res, next) {
    try {
      await this.userService.deleteUser(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async getEnrichedUser(req, res, next) {
    try {
      const enrichedUser = await this.userService.getEnrichedUser(req.params.id);
      res.status(200).json(enrichedUser);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
