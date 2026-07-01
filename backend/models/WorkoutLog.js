import mongoose from 'mongoose';
import { JsonModel } from './jsonDb.js';

const workoutLogSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    exercises: [
      {
        name: { type: String, required: true },
        category: { type: String, default: 'Strength' },
        sets: [
          {
            reps: { type: Number, default: 0 },
            weight: { type: Number, default: 0 },
            completed: { type: Boolean, default: true },
          },
        ],
      },
    ],
    notes: {
      type: String,
      trim: true,
    },
    duration: {
      type: Number, // in minutes
      default: 0,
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

const MongooseWorkoutLog = mongoose.model('WorkoutLog', workoutLogSchema);
const JsonWorkoutLog = new JsonModel('WorkoutLog');

const WorkoutLog = {
  find: (query) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutLog.find(query) : MongooseWorkoutLog.find(query)),
  findOne: (query) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutLog.findOne(query) : MongooseWorkoutLog.findOne(query)),
  findById: (id) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutLog.findById(id) : MongooseWorkoutLog.findById(id)),
  create: (data) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutLog.create(data) : MongooseWorkoutLog.create(data)),
  countDocuments: (query) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutLog.countDocuments(query) : MongooseWorkoutLog.countDocuments(query)),
  insertMany: (array) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutLog.insertMany(array) : MongooseWorkoutLog.insertMany(array)),
};

export default WorkoutLog;
