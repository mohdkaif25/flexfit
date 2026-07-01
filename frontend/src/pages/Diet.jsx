import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Apple,
  Plus,
  Trash2,
  BookOpen,
  Calendar,
  Flame,
  Search,
  Check,
  ChevronRight,
  ChevronDown,
  X,
} from 'lucide-react';

const Diet = () => {
  const { user, request } = useAuth();
  const [meals, setMeals] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tabs: logs | recipes
  const [activeTab, setActiveTab] = useState('logs');

  // Meal Log Form State
  const [showMealModal, setShowMealModal] = useState(false);
  const [mealName, setMealName] = useState('');
  const [mealTimeOfDay, setMealTimeOfDay] = useState('Breakfast');
  const [mealDate, setMealDate] = useState(new Date().toISOString().substring(0, 10));
  const [mealFoods, setMealFoods] = useState([
    { name: '', calories: 150, protein: 10, carbs: 15, fat: 5, servings: 1 },
  ]);

  // Recipe Creator Form State
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [recName, setRecName] = useState('');
  const [recIngredients, setRecIngredients] = useState(['']);
  const [recInstructions, setRecInstructions] = useState(['']);
  const [recCalories, setRecCalories] = useState(300);
  const [recProtein, setRecProtein] = useState(20);
  const [recCarbs, setRecCarbs] = useState(30);
  const [recFat, setRecFat] = useState(10);

  // Search & Detail Recipe state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const loggedMeals = await request('/meals');
      const recipeLib = await request('/recipes');
      setMeals(loggedMeals);
      setRecipes(recipeLib);
    } catch (err) {
      console.error('Error fetching diet data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Meal Logging CRUD ---

  const handleAddFoodRow = () => {
    setMealFoods([
      ...mealFoods,
      { name: '', calories: 100, protein: 5, carbs: 10, fat: 2, servings: 1 },
    ]);
  };

  const handleRemoveFoodRow = (index) => {
    setMealFoods(mealFoods.filter((_, i) => i !== index));
  };

  const handleFoodChange = (index, field, value) => {
    const updated = [...mealFoods];
    if (field === 'name') {
      updated[index][field] = value;
    } else {
      updated[index][field] = Number(value);
    }
    setMealFoods(updated);
  };

  const handleLogMealSubmit = async (e) => {
    e.preventDefault();
    try {
      await request('/meals', {
        method: 'POST',
        body: JSON.stringify({
          name: mealName,
          date: new Date(mealDate),
          timeOfDay: mealTimeOfDay,
          foods: mealFoods.filter((f) => f.name.trim() !== ''),
        }),
      });
      setShowMealModal(false);
      setMealName('');
      setMealFoods([{ name: '', calories: 150, protein: 10, carbs: 15, fat: 5, servings: 1 }]);
      fetchData();
    } catch (err) {
      alert('Failed to log meal');
    }
  };

  const handleDeleteMeal = async (id) => {
    if (!window.confirm('Delete this meal log?')) return;
    try {
      await request(`/meals/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Failed to delete meal log');
    }
  };

  // --- Recipe Creator CRUD ---

  const handleAddIngredientRow = () => setRecIngredients([...recIngredients, '']);
  const handleRemoveIngredientRow = (index) => setRecIngredients(recIngredients.filter((_, i) => i !== index));
  const handleIngredientChange = (index, value) => {
    const updated = [...recIngredients];
    updated[index] = value;
    setRecIngredients(updated);
  };

  const handleAddInstructionRow = () => setRecInstructions([...recInstructions, '']);
  const handleRemoveInstructionRow = (index) => setRecInstructions(recInstructions.filter((_, i) => i !== index));
  const handleInstructionChange = (index, value) => {
    const updated = [...recInstructions];
    updated[index] = value;
    setRecInstructions(updated);
  };

  const handleCreateRecipeSubmit = async (e) => {
    e.preventDefault();
    try {
      await request('/recipes', {
        method: 'POST',
        body: JSON.stringify({
          name: recName,
          ingredients: recIngredients.filter((i) => i.trim() !== ''),
          instructions: recInstructions.filter((i) => i.trim() !== ''),
          calories: Number(recCalories),
          protein: Number(recProtein),
          carbs: Number(recCarbs),
          fat: Number(recFat),
        }),
      });
      setShowRecipeModal(false);
      setRecName('');
      setRecIngredients(['']);
      setRecInstructions(['']);
      fetchData();
    } catch (err) {
      alert('Failed to create recipe');
    }
  };

  const handleLogRecipeAsMeal = async (recipe) => {
    try {
      await request('/meals', {
        method: 'POST',
        body: JSON.stringify({
          name: `Recipe: ${recipe.name}`,
          date: new Date(),
          timeOfDay: 'Breakfast', // default, user can edit
          foods: [
            {
              name: recipe.name,
              calories: recipe.calories,
              protein: recipe.protein,
              carbs: recipe.carbs,
              fat: recipe.fat,
              servings: 1,
            },
          ],
        }),
      });
      alert('Recipe successfully logged to today\'s meals!');
      fetchData();
      setActiveTab('logs');
    } catch (err) {
      alert('Failed to log recipe');
    }
  };

  const filteredRecipes = recipes.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white font-outfit">Diet Planner</h1>
          <p className="text-gray-400 text-sm mt-1">Log foods, monitor macro ratios, and browse fitness recipes.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowMealModal(true)}
            className="flex items-center gap-2 btn-emerald py-2.5 px-4 text-xs font-semibold"
          >
            <Plus size={14} />
            Log Custom Meal
          </button>
          <button
            onClick={() => setShowRecipeModal(true)}
            className="flex items-center gap-2 btn-secondary py-2.5 px-4 text-xs font-semibold"
          >
            <Plus size={14} />
            Create Recipe
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 mb-6">
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'logs'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          Meal Logs ({meals.length})
        </button>
        <button
          onClick={() => setActiveTab('recipes')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'recipes'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          Recipe Library ({recipes.length})
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Meal Logs Tab */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              {meals.length === 0 ? (
                <div className="glass-panel p-8 text-center">
                  <Apple className="mx-auto text-gray-500 mb-3" size={32} />
                  <p className="text-gray-400">No meals logged yet today.</p>
                  <button
                    onClick={() => setShowMealModal(true)}
                    className="text-emerald-400 font-semibold text-sm hover:underline mt-2"
                  >
                    Log your first meal
                  </button>
                </div>
              ) : (
                meals.map((meal) => (
                  <div
                    key={meal._id}
                    className="glass-panel p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-white/10 transition-all duration-200"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-lg font-bold text-white">{meal.name}</h3>
                        <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                          {meal.timeOfDay}
                        </div>
                        <div className="flex items-center gap-1 bg-white/5 px-2.5 py-0.5 rounded-full text-xs text-gray-400">
                          <Calendar size={11} />
                          <span>{new Date(meal.date).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Foods Sublist */}
                      <div className="flex flex-wrap gap-2">
                        {meal.foods.map((food, fIdx) => (
                          <span
                            key={fIdx}
                            className="bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg text-xs text-gray-300"
                          >
                            {food.name} ({food.servings}x)
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Meal Macro Summary & Action */}
                    <div className="flex items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 border-white/5 pt-3 lg:pt-0">
                      <div className="flex gap-4 text-xs font-semibold">
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase">Calories</p>
                          <p className="text-white mt-0.5 font-bold">{meal.totalCalories} kcal</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase">Protein</p>
                          <p className="text-cyan-400 mt-0.5">{meal.totalProtein}g</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase">Carbs</p>
                          <p className="text-yellow-500 mt-0.5">{meal.totalCarbs}g</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-gray-500 uppercase">Fat</p>
                          <p className="text-rose-500 mt-0.5">{meal.totalFat}g</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteMeal(meal._id)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-white/5 transition-all"
                        title="Delete Meal Log"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Recipe Library Tab */}
          {activeTab === 'recipes' && (
            <div className="space-y-6">
              {/* Search Bar */}
              <div className="relative max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <Search size={18} />
                </span>
                <input
                  type="text"
                  placeholder="Search recipes (e.g. oatmeal, salmon)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 pl-10 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>

              {/* Recipe Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Search List */}
                <div className="lg:col-span-1 space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Available Recipes</p>
                  {filteredRecipes.length === 0 ? (
                    <p className="text-gray-400 text-xs">No matching recipes found.</p>
                  ) : (
                    filteredRecipes.map((rec) => (
                      <button
                        key={rec._id}
                        onClick={() => setSelectedRecipe(rec)}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex justify-between items-center ${
                          selectedRecipe?._id === rec._id
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-white/5 border-white/5 text-gray-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm leading-tight">{rec.name}</p>
                          <p className="text-[10px] text-gray-400 mt-1">{rec.calories} kcal | P: {rec.protein}g</p>
                        </div>
                        <ChevronRight size={16} />
                      </button>
                    ))
                  )}
                </div>

                {/* Details View */}
                <div className="lg:col-span-2">
                  {selectedRecipe ? (
                    <div className="glass-panel p-6 space-y-6">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div>
                          <h3 className="text-2xl font-bold text-white">{selectedRecipe.name}</h3>
                          <span className="text-xs text-gray-500 mt-1 block">
                            {selectedRecipe.creator ? 'Custom User Recipe' : 'Global Default Recipe'}
                          </span>
                        </div>
                        <button
                          onClick={() => handleLogRecipeAsMeal(selectedRecipe)}
                          className="flex items-center gap-1 btn-emerald py-1.5 px-3 text-[10px] font-bold tracking-wider uppercase"
                        >
                          <Check size={12} />
                          Log Meal Today
                        </button>
                      </div>

                      {/* Macros Box */}
                      <div className="grid grid-cols-4 gap-4 bg-white/5 border border-white/5 rounded-2xl p-4 text-center">
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase font-semibold">Calories</p>
                          <p className="text-white text-lg font-bold mt-0.5">{selectedRecipe.calories} kcal</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-cyan-500 uppercase font-semibold">Protein</p>
                          <p className="text-cyan-400 text-lg mt-0.5">{selectedRecipe.protein}g</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-yellow-500 uppercase font-semibold">Carbs</p>
                          <p className="text-yellow-500 text-lg mt-0.5">{selectedRecipe.carbs}g</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-rose-500 uppercase font-semibold">Fat</p>
                          <p className="text-rose-500 text-lg mt-0.5">{selectedRecipe.fat}g</p>
                        </div>
                      </div>

                      {/* Ingredients */}
                      <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ingredients</h4>
                        <ul className="list-disc pl-5 space-y-1.5 text-xs text-gray-300">
                          {selectedRecipe.ingredients.map((ing, i) => (
                            <li key={i}>{ing}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Instructions */}
                      <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Instructions</h4>
                        <ol className="list-decimal pl-5 space-y-2 text-xs text-gray-300">
                          {selectedRecipe.instructions.map((ins, i) => (
                            <li key={i} className="pl-1">{ins}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ) : (
                    <div className="glass-panel p-12 text-center flex flex-col items-center justify-center h-full min-h-[300px]">
                      <BookOpen size={48} className="text-gray-600 mb-4" />
                      <p className="text-gray-400 text-sm">Select a recipe from the library to view details, macro breakdown, and preparation instructions.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Log Custom Meal Modal */}
      {showMealModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl glass-panel p-8 shadow-2xl relative my-8">
            <h3 className="text-2xl font-extrabold text-white mb-2 font-outfit">Log Consumed Meal</h3>
            <p className="text-gray-400 text-xs mb-6 font-medium">Record what you ate today to subtract from your calorie target.</p>

            <form onSubmit={handleLogMealSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Meal Name (e.g. Lunch Salad)
                  </label>
                  <input
                    type="text"
                    required
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
                    placeholder="e.g. Post-workout protein shake"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Time of Day
                  </label>
                  <select
                    value={mealTimeOfDay}
                    onChange={(e) => setMealTimeOfDay(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
                  >
                    <option value="Breakfast" className="bg-gray-900">Breakfast</option>
                    <option value="Lunch" className="bg-gray-900">Lunch</option>
                    <option value="Dinner" className="bg-gray-900">Dinner</option>
                    <option value="Snack" className="bg-gray-900">Snack</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Meal Date
                </label>
                <input
                  type="date"
                  required
                  value={mealDate}
                  onChange={(e) => setMealDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>

              {/* Foods Item list */}
              <div className="space-y-4 pt-4 border-t border-white/5 max-h-[250px] overflow-y-auto pr-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Foods / Ingredients</span>
                  <button
                    type="button"
                    onClick={handleAddFoodRow}
                    className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Food
                  </button>
                </div>

                {mealFoods.map((food, index) => (
                  <div key={index} className="bg-white/5 border border-white/5 rounded-xl p-3 space-y-2 relative group">
                    <button
                      type="button"
                      onClick={() => handleRemoveFoodRow(index)}
                      className="absolute top-3 right-3 text-gray-500 hover:text-red-400"
                      disabled={mealFoods.length <= 1}
                    >
                      <Trash2 size={12} />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6">
                      <input
                        type="text"
                        required
                        value={food.name}
                        onChange={(e) => handleFoodChange(index, 'name', e.target.value)}
                        placeholder="Food Item (e.g. Scrambled Eggs)"
                        className="bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <div className="grid grid-cols-4 gap-2">
                        <input
                          type="number"
                          placeholder="Cal"
                          value={food.calories}
                          onChange={(e) => handleFoodChange(index, 'calories', e.target.value)}
                          className="bg-white/5 border border-white/10 rounded-lg py-1 text-white text-xs text-center focus:outline-none focus:border-emerald-500"
                          title="Calories"
                        />
                        <input
                          type="number"
                          placeholder="Prot"
                          value={food.protein}
                          onChange={(e) => handleFoodChange(index, 'protein', e.target.value)}
                          className="bg-white/5 border border-white/10 rounded-lg py-1 text-white text-xs text-center focus:outline-none focus:border-emerald-500"
                          title="Protein (g)"
                        />
                        <input
                          type="number"
                          placeholder="Carb"
                          value={food.carbs}
                          onChange={(e) => handleFoodChange(index, 'carbs', e.target.value)}
                          className="bg-white/5 border border-white/10 rounded-lg py-1 text-white text-xs text-center focus:outline-none focus:border-emerald-500"
                          title="Carbs (g)"
                        />
                        <input
                          type="number"
                          placeholder="Fat"
                          value={food.fat}
                          onChange={(e) => handleFoodChange(index, 'fat', e.target.value)}
                          className="bg-white/5 border border-white/10 rounded-lg py-1 text-white text-xs text-center focus:outline-none focus:border-emerald-500"
                          title="Fat (g)"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowMealModal(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-emerald py-2 px-4 text-xs font-semibold"
                >
                  Save Meal Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Custom Recipe Modal */}
      {showRecipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl glass-panel p-8 shadow-2xl relative my-8">
            <h3 className="text-2xl font-extrabold text-white mb-2 font-outfit">Create Fitness Recipe</h3>
            <p className="text-gray-400 text-xs mb-6">Define a custom meal layout, listing preparation steps and macro targets.</p>

            <form onSubmit={handleCreateRecipeSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Recipe Name
                </label>
                <input
                  type="text"
                  required
                  value={recName}
                  onChange={(e) => setRecName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
                  placeholder="e.g. Avocado Salmon Toast"
                />
              </div>

              {/* Recipe Macros */}
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    value={recCalories}
                    onChange={(e) => setRecCalories(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    value={recProtein}
                    onChange={(e) => setRecProtein(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    value={recCarbs}
                    onChange={(e) => setRecCarbs(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Fat (g)
                  </label>
                  <input
                    type="number"
                    value={recFat}
                    onChange={(e) => setRecFat(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs"
                  />
                </div>
              </div>

              {/* Ingredients List */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Ingredients</span>
                  <button
                    type="button"
                    onClick={handleAddIngredientRow}
                    className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold"
                  >
                    + Add
                  </button>
                </div>
                <div className="max-h-[120px] overflow-y-auto space-y-1.5 pr-2">
                  {recIngredients.map((ing, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input
                        type="text"
                        required
                        value={ing}
                        onChange={(e) => handleIngredientChange(i, e.target.value)}
                        placeholder="e.g. 150g grilled chicken"
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredientRow(i)}
                        className="text-gray-500 hover:text-red-400"
                        disabled={recIngredients.length <= 1}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions List */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Preparation Steps</span>
                  <button
                    type="button"
                    onClick={handleAddInstructionRow}
                    className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold"
                  >
                    + Add
                  </button>
                </div>
                <div className="max-h-[120px] overflow-y-auto space-y-1.5 pr-2">
                  {recInstructions.map((ins, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <span className="text-xs text-gray-500 font-semibold">{i + 1}.</span>
                      <input
                        type="text"
                        required
                        value={ins}
                        onChange={(e) => handleInstructionChange(i, e.target.value)}
                        placeholder="e.g. Season chicken and grill for 10 minutes..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveInstructionRow(i)}
                        className="text-gray-500 hover:text-red-400"
                        disabled={recInstructions.length <= 1}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowRecipeModal(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-emerald py-2 px-4 text-xs font-semibold"
                >
                  Save Recipe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Diet;
