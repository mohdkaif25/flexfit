import mongoose from 'mongoose';
import { JsonModel } from './jsonDb.js';

const workoutTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    exercises: [
      {
        name: { type: String, required: true },
        category: { type: String, default: 'Strength' }, // Strength, Cardio, Stretching
        sets: [
          {
            reps: { type: Number, default: 0 },
            weight: { type: Number, default: 0 }, // in kg/lbs
          },
        ],
      },
    ],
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

const MongooseWorkoutTemplate = mongoose.model('WorkoutTemplate', workoutTemplateSchema);
const JsonWorkoutTemplate = new JsonModel('WorkoutTemplate');

const WorkoutTemplate = {
  find: (query) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutTemplate.find(query) : MongooseWorkoutTemplate.find(query)),
  findOne: (query) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutTemplate.findOne(query) : MongooseWorkoutTemplate.findOne(query)),
  findById: (id) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutTemplate.findById(id) : MongooseWorkoutTemplate.findById(id)),
  create: (data) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutTemplate.create(data) : MongooseWorkoutTemplate.create(data)),
  countDocuments: (query) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutTemplate.countDocuments(query) : MongooseWorkoutTemplate.countDocuments(query)),
  insertMany: (array) => (process.env.USE_JSON_DB === 'true' ? JsonWorkoutTemplate.insertMany(array) : MongooseWorkoutTemplate.insertMany(array)),
};

export default WorkoutTemplate;
