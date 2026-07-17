const mongoose = require('mongoose');
const IUnitOfWork = require('../interfaces/IUnitOfWork');
const MongoUserRepository = require('./MongoUserRepository');

class MongoUnitOfWork extends IUnitOfWork {
  constructor() {
    super();
    this.session = null;
    this.userRepository = null;
  }

  async startTransaction() {
    // Creating a session and starting a transaction requires a replica set.
    // If not using a replica set, this might fail or have no effect.
    // The docker-compose setup initializes a single-node replica set for this to work.
    this.session = await mongoose.startSession();
    this.session.startTransaction();
    this.userRepository = new MongoUserRepository(this.session);
  }

  async commit() {
    if (this.session) {
      await this.session.commitTransaction();
      this.session.endSession();
      this.session = null;
    }
  }

  async rollback() {
    if (this.session) {
      await this.session.abortTransaction();
      this.session.endSession();
      this.session = null;
    }
  }

  getUserRepository() {
    if (!this.userRepository) {
       this.userRepository = new MongoUserRepository(); // non-transactional if startTransaction wasn't called
    }
    return this.userRepository;
  }
}

module.exports = MongoUnitOfWork;
