import Recipe from '../models/Recipe.js';

// @desc    Get all recipes (global default and custom ones)
// @route   GET /api/recipes
// @access  Private
export const getRecipes = async (req, res) => {
  try {
    // Return global recipes (creator: null) and user custom recipes (creator: user._id)
    const recipes = await Recipe.find({
      $or: [{ creator: null }, { creator: req.user._id }],
    });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new recipe
// @route   POST /api/recipes
// @access  Private
export const createRecipe = async (req, res) => {
  const { name, ingredients, instructions, calories, protein, carbs, fat } = req.body;

  try {
    const recipe = new Recipe({
      name,
      ingredients,
      instructions,
      calories,
      protein,
      carbs,
      fat,
      creator: req.user._id,
    });

    const createdRecipe = await recipe.save();
    res.status(201).json(createdRecipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a custom recipe
// @route   DELETE /api/recipes/:id
// @access  Private
export const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      creator: req.user._id, // only creator can delete it
    });

    if (recipe) {
      await recipe.deleteOne();
      res.json({ message: 'Recipe removed' });
    } else {
      res.status(404).json({
        message: 'Recipe not found or you are not authorized to delete it',
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
