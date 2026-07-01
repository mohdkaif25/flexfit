import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/flexifit', {
      serverSelectionTimeoutMS: 2000 // Quick timeout to fail fast and fall back
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    process.env.USE_JSON_DB = 'false';
  } catch (error) {
    console.log(`MongoDB connection failed: ${error.message}`);
    console.log('FlexiFit is falling back to Local JSON File Database mode (persisted in data/*.json).');
    process.env.USE_JSON_DB = 'true';
  }
};

export default connectDB;
