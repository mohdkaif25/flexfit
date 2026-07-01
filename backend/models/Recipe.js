import mongoose from 'mongoose';
import { JsonModel } from './jsonDb.js';

const recipeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    ingredients: [
      {
        type: String,
        required: true,
      },
    ],
    instructions: [
      {
        type: String,
        required: true,
      },
    ],
    calories: {
      type: Number,
      default: 0,
    },
    protein: {
      type: Number,
      default: 0, // in grams
    },
    carbs: {
      type: Number,
      default: 0, // in grams
    },
    fat: {
      type: Number,
      default: 0, // in grams
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null means global default recipe
    },
  },
  {
    timestamps: true,
  }
);

const MongooseRecipe = mongoose.model('Recipe', recipeSchema);
const JsonRecipe = new JsonModel('Recipe');

const Recipe = {
  find: (query) => (process.env.USE_JSON_DB === 'true' ? JsonRecipe.find(query) : MongooseRecipe.find(query)),
  findOne: (query) => (process.env.USE_JSON_DB === 'true' ? JsonRecipe.findOne(query) : MongooseRecipe.findOne(query)),
  findById: (id) => (process.env.USE_JSON_DB === 'true' ? JsonRecipe.findById(id) : MongooseRecipe.findById(id)),
  create: (data) => (process.env.USE_JSON_DB === 'true' ? JsonRecipe.create(data) : MongooseRecipe.create(data)),
  countDocuments: (query) => (process.env.USE_JSON_DB === 'true' ? JsonRecipe.countDocuments(query) : MongooseRecipe.countDocuments(query)),
  insertMany: (array) => (process.env.USE_JSON_DB === 'true' ? JsonRecipe.insertMany(array) : MongooseRecipe.insertMany(array)),
};

export default Recipe;
