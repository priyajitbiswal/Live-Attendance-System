/**
 * Database Connection
 * Connects our app to MongoDB using Mongoose.
 * Mongoose is a library that makes working with MongoDB easier.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // MongoDB connection URI - change this if your MongoDB is elsewhere
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/attendance-system';

    await mongoose.connect(mongoURI);

    console.log('✓ MongoDB connected successfully');
  } catch (error) {
    console.error('✗ MongoDB connection failed:', error.message);
    process.exit(1); // Exit the app if we can't connect to database
  }
};

module.exports = { connectDB };
