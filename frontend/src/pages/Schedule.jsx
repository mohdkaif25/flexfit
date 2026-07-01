import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Dumbbell,
  Apple,
  X,
  Clock,
} from 'lucide-react';

const Schedule = () => {
  const { request } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null); // Date object
  const [scheduleType, setScheduleType] = useState('workout'); // workout | meal
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [mealName, setMealName] = useState('');
  const [mealTimeOfDay, setMealTimeOfDay] = useState('Breakfast');
  const [mealCalories, setMealCalories] = useState(350);

  const fetchData = async () => {
    try {
      setLoading(true);
      const m = await request('/meals');
      const w = await request('/workouts/logs');
      const t = await request('/workouts/templates');
      setMeals(m);
      setWorkouts(w);
      setTemplates(t);
    } catch (err) {
      console.error('Error fetching calendar data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay(); // starting day of the week
  const totalDays = new Date(year, month + 1, 0).getDate(); // days in current month
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const daysArray = [];

  // Previous month padding days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    daysArray.push({
      day: prevMonthTotalDays - i,
      isCurrentMonth: false,
      date: new Date(year, month - 1, prevMonthTotalDays - i),
    });
  }

  // Current month days
  for (let i = 1; i <= totalDays; i++) {
    daysArray.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(year, month, i),
    });
  }

  // Next month padding days to fill 6 rows (42 grid cells)
  const remaining = 42 - daysArray.length;
  for (let i = 1; i <= remaining; i++) {
    daysArray.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(year, month + 1, i),
    });
  }

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Get workouts and meals for a specific cell date
  const getLogsForDate = (date) => {
    const dateStr = date.toDateString();
    const dayWorkouts = workouts.filter((w) => new Date(w.date).toDateString() === dateStr);
    const dayMeals = meals.filter((m) => new Date(m.date).toDateString() === dateStr);
    return { dayWorkouts, dayMeals };
  };

  const handleCellClick = (date) => {
    setSelectedDay(date);
    setShowScheduleModal(true);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (scheduleType === 'workout') {
        const template = templates.find((t) => t._id === selectedTemplateId);
        if (!template) return alert('Please select a template');

        await request('/workouts/logs', {
          method: 'POST',
          body: JSON.stringify({
            name: `${template.name} (Scheduled)`,
            date: selectedDay,
            exercises: template.exercises.map((ex) => ({
              ...ex,
              sets: ex.sets.map((s) => ({ ...s, completed: true })),
            })),
            notes: 'Scheduled via calendar',
            duration: 60,
          }),
        });
      } else {
        await request('/meals', {
          method: 'POST',
          body: JSON.stringify({
            name: mealName || 'Scheduled Meal',
            date: selectedDay,
            timeOfDay: mealTimeOfDay,
            foods: [
              {
                name: mealName || 'Planned Meal',
                calories: Number(mealCalories),
                protein: Math.round(mealCalories * 0.08),
                carbs: Math.round(mealCalories * 0.1),
                fat: Math.round(mealCalories * 0.03),
                servings: 1,
              },
            ],
          }),
        });
      }

      setShowScheduleModal(false);
      setSelectedTemplateId('');
      setMealName('');
      fetchData();
    } catch (err) {
      alert('Failed to schedule item');
    }
  };

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white font-outfit">Calendar Schedule</h1>
          <p className="text-gray-400 text-sm mt-1">Schedule workouts, plan meals, and log historical fitness days.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="glass-panel p-6">
          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold font-outfit text-white">
              {MONTHS[month]} {year}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={prevMonth}
                className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Days of the Week header */}
          <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-2">
            {daysArray.map((cell, index) => {
              const { dayWorkouts, dayMeals } = getLogsForDate(cell.date);
              const isToday = cell.date.toDateString() === new Date().toDateString();

              return (
                <div
                  key={index}
                  onClick={() => handleCellClick(cell.date)}
                  className={`min-h-[100px] bg-white/[0.02] border rounded-xl p-2 flex flex-col justify-between hover:bg-white/[0.06] hover:border-white/20 transition-all duration-200 cursor-pointer ${
                    cell.isCurrentMonth ? 'border-white/5' : 'border-white/[0.01] opacity-30'
                  } ${isToday ? 'ring-2 ring-cyan-500/50 bg-cyan-500/[0.02] border-cyan-500/30' : ''}`}
                >
                  {/* Day Number */}
                  <div className="flex justify-between items-start">
                    <span className={`text-xs font-bold ${isToday ? 'text-cyan-400' : 'text-gray-400'}`}>
                      {cell.day}
                    </span>
                  </div>

                  {/* Daily logs indicators */}
                  <div className="space-y-1 mt-2">
                    {dayWorkouts.map((w, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/15 px-1.5 py-0.5 rounded text-[9px] font-medium leading-none truncate"
                        title={w.name}
                      >
                        <Dumbbell size={8} />
                        <span>{w.name.replace(' (Scheduled)', '')}</span>
                      </div>
                    ))}
                    {dayMeals.map((m, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-1.5 py-0.5 rounded text-[9px] font-medium leading-none truncate"
                        title={m.name}
                      >
                        <Apple size={8} />
                        <span>{m.name.replace('Recipe: ', '')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Schedule Item Modal */}
      {showScheduleModal && selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md glass-panel p-8 shadow-2xl relative">
            <h3 className="text-xl font-extrabold text-white mb-2 font-outfit flex items-center gap-2">
              Plan Activity
            </h3>
            <p className="text-gray-400 text-xs mb-6 font-medium">
              Schedule workouts or log planned meals for **{selectedDay.toLocaleDateString()}**.
            </p>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div className="flex border-b border-white/5 pb-2.5 mb-4">
                <button
                  type="button"
                  onClick={() => setScheduleType('workout')}
                  className={`flex-1 py-1.5 text-xs font-semibold text-center rounded-lg transition-all ${
                    scheduleType === 'workout'
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Workout Routine
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleType('meal')}
                  className={`flex-1 py-1.5 text-xs font-semibold text-center rounded-lg transition-all ${
                    scheduleType === 'meal'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Planned Meal
                </button>
              </div>

              {scheduleType === 'workout' ? (
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Select Workout Template
                  </label>
                  {templates.length === 0 ? (
                    <p className="text-red-400 text-xs mt-1">
                      No templates available. Create a template in Workouts first.
                    </p>
                  ) : (
                    <select
                      required
                      value={selectedTemplateId}
                      onChange={(e) => setSelectedTemplateId(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                    >
                      <option value="" className="bg-gray-900">-- Choose Routine Template --</option>
                      {templates.map((temp) => (
                        <option key={temp._id} value={temp._id} className="bg-gray-900">
                          {temp.name} ({temp.exercises.length} Exercises)
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                      Meal Name
                    </label>
                    <input
                      type="text"
                      required
                      value={mealName}
                      onChange={(e) => setMealName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
                      placeholder="e.g. Scrambled eggs & shakes"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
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
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                        Estimated Calories (kcal)
                      </label>
                      <input
                        type="number"
                        required
                        value={mealCalories}
                        onChange={(e) => setMealCalories(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scheduleType === 'workout' && templates.length === 0}
                  className={`py-2 px-4 text-xs font-semibold rounded-xl transition-all ${
                    scheduleType === 'workout' ? 'btn-primary' : 'btn-emerald'
                  }`}
                >
                  Log Scheduled Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;
