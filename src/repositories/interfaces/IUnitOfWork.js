class IUnitOfWork {
  async startTransaction() { throw new Error("Method not implemented."); }
  async commit() { throw new Error("Method not implemented."); }
  async rollback() { throw new Error("Method not implemented."); }
  getUserRepository() { throw new Error("Method not implemented."); }
}

module.exports = IUnitOfWork;
