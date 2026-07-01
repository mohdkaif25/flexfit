import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { BarChart2, Flame, Dumbbell, Apple } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
  LineChart,
  Line,
} from 'recharts';

const Reports = () => {
  const { user, request } = () => {
    // Avoid double hooks call, safely destructure
    return useAuth();
  };
  const auth = useAuth();
  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const m = await auth.request('/meals');
        const w = await auth.request('/workouts/logs');
        setMeals(m);
        setWorkouts(w);
      } catch (err) {
        console.error('Error fetching reports data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Process data for the last 7 days
  const getAnalyticsData = () => {
    const dataMap = {};

    // Get last 7 calendar dates
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      dataMap[key] = {
        dateStr: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        workoutCount: 0,
      };
    }

    // Accumulate meals
    meals.forEach((meal) => {
      const key = new Date(meal.date).toDateString();
      if (dataMap[key]) {
        dataMap[key].calories += meal.totalCalories || 0;
        dataMap[key].protein += meal.totalProtein || 0;
        dataMap[key].carbs += meal.totalCarbs || 0;
        dataMap[key].fat += meal.totalFat || 0;
      }
    });

    // Accumulate workouts
    workouts.forEach((workout) => {
      const key = new Date(workout.date).toDateString();
      if (dataMap[key]) {
        dataMap[key].workoutCount += 1;
      }
    });

    return Object.values(dataMap);
  };

  const chartData = getAnalyticsData();

  // Aggregate stats
  const totalCalories = chartData.reduce((sum, d) => sum + d.calories, 0);
  const averageCalories = Math.round(totalCalories / 7);
  const totalWorkouts = chartData.reduce((sum, d) => sum + d.workoutCount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white font-outfit">Reports & Analytics</h1>
          <p className="text-gray-400 text-sm mt-1">Analyze calories consumed, macronutrient balance, and workout frequencies over time.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quick Aggregate Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-5 flex items-center gap-4">
              <div className="bg-emerald-500/10 p-3 rounded-2xl text-emerald-400 border border-emerald-500/10">
                <Flame size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Weekly Calorie Average</p>
                <h4 className="text-2xl font-bold font-outfit text-white mt-1">
                  {averageCalories} kcal / day
                </h4>
              </div>
            </div>

            <div className="glass-panel p-5 flex items-center gap-4">
              <div className="bg-cyan-500/10 p-3 rounded-2xl text-cyan-400 border border-cyan-500/10">
                <Dumbbell size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Weekly Workouts Completed</p>
                <h4 className="text-2xl font-bold font-outfit text-white mt-1">
                  {totalWorkouts} Sessions
                </h4>
              </div>
            </div>

            <div className="glass-panel p-5 flex items-center gap-4">
              <div className="bg-orange-500/10 p-3 rounded-2xl text-orange-400 border border-orange-500/10">
                <BarChart2 size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Macro Focus</p>
                <h4 className="text-xl font-bold font-outfit text-white mt-1.5 flex gap-2 items-center">
                  <span>P: {auth.user?.targetMacros?.protein}g</span>
                  <span className="text-gray-500">|</span>
                  <span>C: {auth.user?.targetMacros?.carbs}g</span>
                </h4>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Calories Intake vs Goal */}
            <div className="glass-panel p-5">
              <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
                <Apple size={18} className="text-emerald-400" /> Daily Calorie Intake vs Goal
              </h3>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="dateStr" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <ReferenceLine y={auth.user?.dailyCalorieTarget || 2000} stroke="#EF4444" strokeDasharray="3 3" label={{ value: 'Target', position: 'top', fill: '#EF4444', fontSize: 10 }} />
                    <Bar dataKey="calories" name="Consumed (kcal)" fill="#10B981" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Macro Distribution Over Time */}
            <div className="glass-panel p-5">
              <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
                <BarChart2 size={18} className="text-cyan-400" /> Macro Balance Trend (grams)
              </h3>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="dateStr" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Line type="monotone" dataKey="protein" name="Protein" stroke="#06B6D4" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="carbs" name="Carbs" stroke="#F59E0B" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="fat" name="Fat" stroke="#EF4444" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Workout Frequency */}
          <div className="glass-panel p-5">
            <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
              <Dumbbell size={18} className="text-violet-400" /> Workout Log Frequency
            </h3>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="dateStr" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} tickCount={4} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                  <Bar dataKey="workoutCount" name="Workouts Logged" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
