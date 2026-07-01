import express from 'express';
import {
  getRecipes,
  createRecipe,
  deleteRecipe,
} from '../controllers/recipeController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // protect all recipe routes

router.route('/').get(getRecipes).post(createRecipe);
router.route('/:id').delete(deleteRecipe);

export default router;
