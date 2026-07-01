import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { JsonModel } from './jsonDb.js';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    dailyCalorieTarget: {
      type: Number,
      default: 2000,
    },
    targetMacros: {
      protein: { type: Number, default: 150 }, // in grams
      carbs: { type: Number, default: 200 },   // in grams
      fat: { type: Number, default: 65 },      // in grams
    },
    height: {
      type: Number, // in cm
      default: 175,
    },
    weightTarget: {
      type: Number, // in kg
      default: 70,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving (Mongoose)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password (Mongoose)
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const MongooseUser = mongoose.model('User', userSchema);

// JSON Fallback Hook & Methods
const jsonUserPreSave = async (instance) => {
  if (instance.password && !instance.password.startsWith('$2a$')) {
    const salt = await bcrypt.genSalt(10);
    instance.password = await bcrypt.hash(instance.password, salt);
  }
};

const jsonUserMethods = {
  async matchPassword(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  },
};

const JsonUser = new JsonModel('User', jsonUserPreSave, jsonUserMethods);

// Dynamic Resolver Wrapper
const User = {
  find: (query) => (process.env.USE_JSON_DB === 'true' ? JsonUser.find(query) : MongooseUser.find(query)),
  findOne: (query) => (process.env.USE_JSON_DB === 'true' ? JsonUser.findOne(query) : MongooseUser.findOne(query)),
  findById: (id) => (process.env.USE_JSON_DB === 'true' ? JsonUser.findById(id) : MongooseUser.findById(id)),
  create: (data) => (process.env.USE_JSON_DB === 'true' ? JsonUser.create(data) : MongooseUser.create(data)),
  countDocuments: (query) => (process.env.USE_JSON_DB === 'true' ? JsonUser.countDocuments(query) : MongooseUser.countDocuments(query)),
  insertMany: (array) => (process.env.USE_JSON_DB === 'true' ? JsonUser.insertMany(array) : MongooseUser.insertMany(array)),
};

export default User;
