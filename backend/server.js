import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import workoutRoutes from './routes/workoutRoutes.js';
import mealRoutes from './routes/mealRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import Recipe from './models/Recipe.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/progress', progressRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'FlexiFit API is running...' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

// Connect to DB and start server
connectDB().then(async () => {
  // Seed global recipes if none exist
  try {
    const count = await Recipe.countDocuments({ creator: null });
    if (count === 0) {
      console.log('Seeding default global recipes...');
      const defaultRecipes = [
        {
          name: 'Protein Banana Oatmeal',
          ingredients: [
            '1/2 cup rolled oats',
            '1 cup almond milk',
            '1 scoop Whey protein powder (vanilla or chocolate)',
            '1 medium banana, sliced',
            '1 tbsp chia seeds',
            '1/2 tsp cinnamon',
          ],
          instructions: [
            'In a small pot, bring oats and almond milk to a gentle simmer over medium heat.',
            'Stir continuously for 5 minutes until thickened.',
            'Remove from heat. Let it cool for 1 minute, then stir in the protein powder and cinnamon.',
            'Pour into a bowl, top with sliced bananas and chia seeds, and enjoy!',
          ],
          calories: 420,
          protein: 32,
          carbs: 56,
          fat: 8,
          creator: null,
        },
        {
          name: 'Grilled Chicken & Quinoa Salad',
          ingredients: [
            '150g chicken breast, boneless and skinless',
            '1/2 cup cooked quinoa',
            '1 cup mixed baby greens',
            '1/2 cucumber, diced',
            '5-6 cherry tomatoes, halved',
            '1 tbsp olive oil',
            '1 tbsp lemon juice',
          ],
          instructions: [
            'Season chicken breast with salt, pepper, and garlic powder.',
            'Grill chicken in a hot pan for 6-7 minutes on each side until fully cooked. Let rest, then slice.',
            'In a large bowl, combine mixed greens, cooked quinoa, cucumber, and cherry tomatoes.',
            'Whisk olive oil and lemon juice together for the dressing, then toss with the salad.',
            'Top with grilled chicken breast and serve.',
          ],
          calories: 480,
          protein: 42,
          carbs: 38,
          fat: 16,
          creator: null,
        },
        {
          name: 'Baked Lemon Garlic Salmon',
          ingredients: [
            '170g Salmon fillet',
            '1 medium sweet potato, cubed',
            '1 cup broccoli florets',
            '1 tbsp olive oil',
            '1 clove garlic, minced',
            '1/2 lemon, sliced',
          ],
          instructions: [
            'Preheat oven to 400°F (200°C).',
            'Toss sweet potato cubes in half of the olive oil, salt, and pepper. Spread on a baking sheet and bake for 15 minutes.',
            'Place salmon fillet and broccoli on the same baking sheet. Drizzle with remaining olive oil and minced garlic.',
            'Top salmon with lemon slices.',
            'Bake everything for another 12-15 minutes until salmon flakes easily and sweet potatoes are tender.',
          ],
          calories: 520,
          protein: 38,
          carbs: 42,
          fat: 22,
          creator: null,
        },
        {
          name: 'Scrambled Eggs with Avocado Toast',
          ingredients: [
            '3 large whole eggs',
            '2 slices whole grain bread',
            '1/2 medium avocado',
            'Pinch of red pepper flakes',
            'Salt and pepper to taste',
          ],
          instructions: [
            'Toast the whole grain bread.',
            'In a bowl, mash the avocado with salt, pepper, and a squeeze of lemon juice. Spread onto toasts.',
            'Whisk the eggs, then scramble them in a non-stick pan over medium-low heat until fluffy.',
            'Top the toast with scrambled eggs, sprinkle red pepper flakes, and serve hot.',
          ],
          calories: 460,
          protein: 24,
          carbs: 30,
          fat: 26,
          creator: null,
        },
      ];
      await Recipe.insertMany(defaultRecipes);
      console.log('Seeded successfully!');
    }
  } catch (err) {
    console.error('Error seeding recipes:', err);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
