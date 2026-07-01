import Meal from '../models/Meal.js';

// @desc    Get user meals
// @route   GET /api/meals
// @access  Private
export const getMeals = async (req, res) => {
  try {
    const meals = await Meal.find({ creator: req.user._id }).sort({ date: -1 });
    res.json(meals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a meal log
// @route   POST /api/meals
// @access  Private
export const createMeal = async (req, res) => {
  const { name, date, timeOfDay, foods } = req.body;

  try {
    const meal = new Meal({
      name,
      date,
      timeOfDay,
      foods,
      creator: req.user._id,
    });

    const createdMeal = await meal.save();
    res.status(201).json(createdMeal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a meal log
// @route   PUT /api/meals/:id
// @access  Private
export const updateMeal = async (req, res) => {
  const { name, date, timeOfDay, foods } = req.body;

  try {
    const meal = await Meal.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });

    if (meal) {
      meal.name = name || meal.name;
      meal.date = date || meal.date;
      meal.timeOfDay = timeOfDay || meal.timeOfDay;
      if (foods) {
        meal.foods = foods;
      }

      // Note: pre-save hook will automatically recalculate total macros/calories
      const updatedMeal = await meal.save();
      res.json(updatedMeal);
    } else {
      res.status(404).json({ message: 'Meal log not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a meal log
// @route   DELETE /api/meals/:id
// @access  Private
export const deleteMeal = async (req, res) => {
  try {
    const meal = await Meal.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });

    if (meal) {
      await meal.deleteOne();
      res.json({ message: 'Meal log removed' });
    } else {
      res.status(404).json({ message: 'Meal log not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
