import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import QuotesCard from '../components/QuotesCard';
import {
  Activity,
  Flame,
  Scale,
  Plus,
  Settings,
  Target,
  CheckCircle,
  Apple,
  Dumbbell,
} from 'lucide-react';

const Dashboard = () => {
  const { user, request, updateProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    caloriesConsumed: 0,
    proteinConsumed: 0,
    carbsConsumed: 0,
    fatConsumed: 0,
    workoutsCount: 0,
    currentWeight: 0,
  });

  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [editCalories, setEditCalories] = useState(user?.dailyCalorieTarget || 2000);
  const [editProtein, setEditProtein] = useState(user?.targetMacros?.protein || 150);
  const [editCarbs, setEditCarbs] = useState(user?.targetMacros?.carbs || 200);
  const [editFat, setEditFat] = useState(user?.targetMacros?.fat || 65);
  const [editWeightTarget, setEditWeightTarget] = useState(user?.weightTarget || 70);
  const [editHeight, setEditHeight] = useState(user?.height || 175);

  useEffect(() => {
    if (user) {
      setEditCalories(user.dailyCalorieTarget);
      setEditProtein(user.targetMacros?.protein || 150);
      setEditCarbs(user.targetMacros?.carbs || 200);
      setEditFat(user.targetMacros?.fat || 65);
      setEditWeightTarget(user.weightTarget || 70);
      setEditHeight(user.height || 175);
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const todayStr = new Date().toDateString();

      // Fetch meals
      const meals = await request('/meals');
      const todayMeals = meals.filter(
        (m) => new Date(m.date).toDateString() === todayStr
      );

      let cal = 0, prot = 0, carb = 0, fat = 0;
      todayMeals.forEach((meal) => {
        cal += meal.totalCalories || 0;
        prot += meal.totalProtein || 0;
        carb += meal.totalCarbs || 0;
        fat += meal.totalFat || 0;
      });

      // Fetch workouts
      const workouts = await request('/workouts/logs');
      const todayWorkouts = workouts.filter(
        (w) => new Date(w.date).toDateString() === todayStr
      );

      // Fetch progress (latest weight)
      const progress = await request('/progress');
      const latestWeight = progress.length > 0 ? progress[progress.length - 1].weight : 0;

      setStats({
        caloriesConsumed: cal,
        proteinConsumed: prot,
        carbsConsumed: carb,
        fatConsumed: fat,
        workoutsCount: todayWorkouts.length,
        currentWeight: latestWeight || user?.weightTarget || 70, // fallback if no log
      });
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({
        dailyCalorieTarget: Number(editCalories),
        targetMacros: {
          protein: Number(editProtein),
          carbs: Number(editCarbs),
          fat: Number(editFat),
        },
        weightTarget: Number(editWeightTarget),
        height: Number(editHeight),
      });
      setShowSettings(false);
      fetchDashboardData();
    } catch (err) {
      alert('Failed to update goals');
    }
  };

  // Percentage Calculations
  const caloriePercent = Math.min(
    Math.round((stats.caloriesConsumed / (user?.dailyCalorieTarget || 2000)) * 100),
    100
  );
  const proteinPercent = Math.min(
    Math.round((stats.proteinConsumed / (user?.targetMacros?.protein || 150)) * 100),
    100
  );
  const carbsPercent = Math.min(
    Math.round((stats.carbsConsumed / (user?.targetMacros?.carbs || 200)) * 100),
    100
  );
  const fatPercent = Math.min(
    Math.round((stats.fatConsumed / (user?.targetMacros?.fat || 65)) * 100),
    100
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Top Welcome Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white font-outfit">
            Hey,{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              {user?.username}
            </span>
            !
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Track your logs, manage your diet macros, and hit your fitness targets.
          </p>
        </div>
        <button
          onClick={() => setShowSettings(true)}
          className="flex items-center justify-center gap-2 btn-secondary py-2.5 px-4 text-xs font-semibold self-start md:self-auto"
        >
          <Settings size={14} />
          Adjust Goals
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Calorie Intake Card */}
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-200">Daily Calorie Balance</h3>
            <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400">
              <Flame size={18} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Circular Dial */}
            <div className="flex flex-col items-center justify-center relative">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-gray-800"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-emerald-500 transition-all duration-1000 ease-out"
                  strokeWidth="10"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * caloriePercent) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-outfit font-extrabold text-white">
                  {stats.caloriesConsumed}
                </span>
                <span className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase mt-0.5">
                  / {user?.dailyCalorieTarget || 2000} KCAL
                </span>
              </div>
            </div>

            {/* Macro details */}
            <div className="space-y-4">
              {/* Protein Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-gray-400 mb-1">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>Protein</span>
                  <span className="text-gray-200">
                    {stats.proteinConsumed}g / {user?.targetMacros?.protein || 150}g ({proteinPercent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-1000"
                    style={{ width: `${proteinPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Carbs Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-gray-400 mb-1">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>Carbs</span>
                  <span className="text-gray-200">
                    {stats.carbsConsumed}g / {user?.targetMacros?.carbs || 200}g ({carbsPercent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full transition-all duration-1000"
                    style={{ width: `${carbsPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Fat Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-gray-400 mb-1">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>Fat</span>
                  <span className="text-gray-200">
                    {stats.fatConsumed}g / {user?.targetMacros?.fat || 65}g ({fatPercent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 to-rose-500 rounded-full transition-all duration-1000"
                    style={{ width: `${fatPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Motivational Card */}
        <QuotesCard />
      </div>

      {/* Statistics and Quick Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
        {/* Workout Stats */}
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="bg-cyan-500/10 p-3 rounded-2xl text-cyan-400 border border-cyan-500/10">
            <Dumbbell size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Today's Workouts</p>
            <h4 className="text-2xl font-bold font-outfit text-white mt-1">
              {stats.workoutsCount} Logged
            </h4>
          </div>
        </div>

        {/* Current Weight Stats */}
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="bg-violet-500/10 p-3 rounded-2xl text-violet-400 border border-violet-500/10">
            <Scale size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Current Weight</p>
            <h4 className="text-2xl font-bold font-outfit text-white mt-1">
              {stats.currentWeight} kg
            </h4>
          </div>
        </div>

        {/* Target Weight Stats */}
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="bg-orange-500/10 p-3 rounded-2xl text-orange-400 border border-orange-500/10">
            <Target size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Target Weight</p>
            <h4 className="text-2xl font-bold font-outfit text-white mt-1">
              {user?.weightTarget || 70} kg
            </h4>
          </div>
        </div>

        {/* Height Stats */}
        <div className="glass-panel p-5 flex items-center gap-4">
          <div className="bg-emerald-500/10 p-3 rounded-2xl text-emerald-400 border border-emerald-500/10">
            <Activity size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">User Height</p>
            <h4 className="text-2xl font-bold font-outfit text-white mt-1">
              {user?.height || 175} cm
            </h4>
          </div>
        </div>
      </div>

      {/* Adjust Goals Modal (Settings) */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg glass-panel p-8 shadow-2xl relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-t-2xl"></div>
            
            <h3 className="text-2xl font-extrabold text-white mb-2 font-outfit flex items-center gap-2">
              Adjust Fitness Goals
            </h3>
            <p className="text-gray-400 text-xs mb-6">
              Recalculate calories, macro breakdowns, and body weight metrics.
            </p>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Daily Calorie Target (kcal)
                  </label>
                  <input
                    type="number"
                    required
                    value={editCalories}
                    onChange={(e) => setEditCalories(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Target Weight (kg)
                  </label>
                  <input
                    type="number"
                    required
                    value={editWeightTarget}
                    onChange={(e) => setEditWeightTarget(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    required
                    value={editProtein}
                    onChange={(e) => setEditProtein(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    required
                    value={editCarbs}
                    onChange={(e) => setEditCarbs(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Fat (g)
                  </label>
                  <input
                    type="number"
                    required
                    value={editFat}
                    onChange={(e) => setEditFat(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Height (cm)
                </label>
                <input
                  type="number"
                  required
                  value={editHeight}
                  onChange={(e) => setEditHeight(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-4 text-xs font-semibold"
                >
                  Save Goals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
