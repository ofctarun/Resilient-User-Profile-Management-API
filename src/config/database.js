const mongoose = require('mongoose');
const config = require('./index');
const User = require('../models/User');

const connectDB = async () => {
  try {
    let uri = `mongodb://${config.db.host}:${config.db.port}/${config.db.name}`;
    let options = {};
    
    // When authentication is provided
    if (config.db.user && config.db.password) {
      uri = `mongodb://${config.db.user}:${config.db.password}@${config.db.host}:${config.db.port}/${config.db.name}?authSource=admin`;
    }
    
    console.log(`Connecting to MongoDB at ${config.db.host}:${config.db.port}`);
    await mongoose.connect(uri, options);
    console.log('MongoDB connected successfully');
    
    await seedDatabase();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    const count = await User.countDocuments();
    if (count === 0) {
      console.log('Database is empty. Seeding initial users...');
      await User.create([
        { _id: 'user-1', name: 'Alice Wonderland', email: 'alice@example.com', registrationDate: new Date('2023-01-15T10:00:00Z') },
        { _id: 'user-2', name: 'Bob The Builder', email: 'bob@example.com', registrationDate: new Date('2023-01-16T11:30:00Z') },
        { _id: 'user-3', name: 'Charlie Chaplin', email: 'charlie@example.com', registrationDate: new Date('2023-01-17T14:00:00Z') }
      ]);
      console.log('Database seeded with initial users.');
    }
  } catch (error) {
    console.error('Failed to seed database:', error.message);
  }
};

module.exports = connectDB;
