import mongoose from 'mongoose';
import { JsonModel } from './jsonDb.js';

const mealSchema = new mongoose.Schema(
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
    timeOfDay: {
      type: String,
      required: true,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
    },
    foods: [
      {
        name: { type: String, required: true },
        calories: { type: Number, default: 0 },
        protein: { type: Number, default: 0 }, // in grams
        carbs: { type: Number, default: 0 },   // in grams
        fat: { type: Number, default: 0 },     // in grams
        servings: { type: Number, default: 1 },
      },
    ],
    totalCalories: {
      type: Number,
      default: 0,
    },
    totalProtein: {
      type: Number,
      default: 0,
    },
    totalCarbs: {
      type: Number,
      default: 0,
    },
    totalFat: {
      type: Number,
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

// Pre-save hook for Mongoose
mealSchema.pre('save', function (next) {
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  this.foods.forEach((food) => {
    calories += (food.calories || 0) * (food.servings || 1);
    protein += (food.protein || 0) * (food.servings || 1);
    carbs += (food.carbs || 0) * (food.servings || 1);
    fat += (food.fat || 0) * (food.servings || 1);
  });

  this.totalCalories = Math.round(calories);
  this.totalProtein = Math.round(protein);
  this.totalCarbs = Math.round(carbs);
  this.totalFat = Math.round(fat);

  next();
});

const MongooseMeal = mongoose.model('Meal', mealSchema);

// Pre-save hook for JSON database fallback
const jsonMealPreSave = async (instance) => {
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  if (instance.foods) {
    instance.foods.forEach((food) => {
      calories += (food.calories || 0) * (food.servings || 1);
      protein += (food.protein || 0) * (food.servings || 1);
      carbs += (food.carbs || 0) * (food.servings || 1);
      fat += (food.fat || 0) * (food.servings || 1);
    });
  }

  instance.totalCalories = Math.round(calories);
  instance.totalProtein = Math.round(protein);
  instance.totalCarbs = Math.round(carbs);
  instance.totalFat = Math.round(fat);
};

const JsonMeal = new JsonModel('Meal', jsonMealPreSave);

const Meal = {
  find: (query) => (process.env.USE_JSON_DB === 'true' ? JsonMeal.find(query) : MongooseMeal.find(query)),
  findOne: (query) => (process.env.USE_JSON_DB === 'true' ? JsonMeal.findOne(query) : MongooseMeal.findOne(query)),
  findById: (id) => (process.env.USE_JSON_DB === 'true' ? JsonMeal.findById(id) : MongooseMeal.findById(id)),
  create: (data) => (process.env.USE_JSON_DB === 'true' ? JsonMeal.create(data) : MongooseMeal.create(data)),
  countDocuments: (query) => (process.env.USE_JSON_DB === 'true' ? JsonMeal.countDocuments(query) : MongooseMeal.countDocuments(query)),
  insertMany: (array) => (process.env.USE_JSON_DB === 'true' ? JsonMeal.insertMany(array) : MongooseMeal.insertMany(array)),
};

export default Meal;
