const IUserRepository = require('../interfaces/IUserRepository');
const User = require('../../models/User');

class MongoUserRepository extends IUserRepository {
  constructor(session = null) {
    super();
    this.session = session;
  }

  async create(user) {
    const newUser = new User(user);
    await newUser.save({ session: this.session });
    return newUser;
  }

  async findById(id) {
    return await User.findById(id).session(this.session);
  }

  async update(id, updates) {
    return await User.findByIdAndUpdate(id, updates, { new: true, session: this.session });
  }

  async delete(id) {
    const user = await User.findByIdAndDelete(id, { session: this.session });
    return user ? true : false;
  }

  async findByEmail(email) {
    return await User.findOne({ email }).session(this.session);
  }
}

module.exports = MongoUserRepository;
