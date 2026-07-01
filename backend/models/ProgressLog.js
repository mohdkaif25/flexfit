import mongoose from 'mongoose';
import { JsonModel } from './jsonDb.js';

const progressLogSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    weight: {
      type: Number, // in kg
      required: true,
    },
    measurements: {
      chest: { type: Number, default: 0 },  // in cm
      waist: { type: Number, default: 0 },  // in cm
      hips: { type: Number, default: 0 },   // in cm
      biceps: { type: Number, default: 0 }, // in cm
      thighs: { type: Number, default: 0 }, // in cm
    },
    notes: {
      type: String,
      trim: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

progressLogSchema.index({ creator: 1, date: 1 });

const MongooseProgressLog = mongoose.model('ProgressLog', progressLogSchema);
const JsonProgressLog = new JsonModel('ProgressLog');

const ProgressLog = {
  find: (query) => (process.env.USE_JSON_DB === 'true' ? JsonProgressLog.find(query) : MongooseProgressLog.find(query)),
  findOne: (query) => (process.env.USE_JSON_DB === 'true' ? JsonProgressLog.findOne(query) : MongooseProgressLog.findOne(query)),
  findById: (id) => (process.env.USE_JSON_DB === 'true' ? JsonProgressLog.findById(id) : MongooseProgressLog.findById(id)),
  create: (data) => (process.env.USE_JSON_DB === 'true' ? JsonProgressLog.create(data) : MongooseProgressLog.create(data)),
  countDocuments: (query) => (process.env.USE_JSON_DB === 'true' ? JsonProgressLog.countDocuments(query) : MongooseProgressLog.countDocuments(query)),
  insertMany: (array) => (process.env.USE_JSON_DB === 'true' ? JsonProgressLog.insertMany(array) : MongooseProgressLog.insertMany(array)),
};

export default ProgressLog;
