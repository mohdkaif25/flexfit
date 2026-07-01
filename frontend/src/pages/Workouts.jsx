import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Dumbbell,
  Plus,
  Trash2,
  Calendar,
  Clock,
  FileText,
  Play,
  Save,
  ChevronDown,
  ChevronUp,
  X,
  Edit2,
  CheckCircle,
} from 'lucide-react';

const Workouts = () => {
  const { request } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // View States
  const [activeTab, setActiveTab] = useState('templates'); // templates | logs | active
  
  // Create Template Form State
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDesc, setTemplateDesc] = useState('');
  const [templateExercises, setTemplateExercises] = useState([
    { name: '', category: 'Strength', sets: [{ reps: 10, weight: 20 }] },
  ]);

  // Live Logging Session State
  const [activeWorkout, setActiveWorkout] = useState(null); // { name, exercises: [], duration, notes }
  const [isEditingLog, setIsEditingLog] = useState(false);
  const [editingLogId, setEditingLogId] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const temps = await request('/workouts/templates');
      const hist = await request('/workouts/logs');
      setTemplates(temps);
      setLogs(hist);
    } catch (err) {
      console.error('Error fetching workout data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Templates CRUD ---

  const handleAddExerciseRow = () => {
    setTemplateExercises([
      ...templateExercises,
      { name: '', category: 'Strength', sets: [{ reps: 10, weight: 20 }] },
    ]);
  };

  const handleRemoveExerciseRow = (index) => {
    setTemplateExercises(templateExercises.filter((_, i) => i !== index));
  };

  const handleExerciseChange = (index, field, value) => {
    const updated = [...templateExercises];
    updated[index][field] = value;
    setTemplateExercises(updated);
  };

  const handleAddSetRow = (exIndex) => {
    const updated = [...templateExercises];
    const lastSet = updated[exIndex].sets[updated[exIndex].sets.length - 1];
    updated[exIndex].sets.push({
      reps: lastSet ? lastSet.reps : 10,
      weight: lastSet ? lastSet.weight : 20,
    });
    setTemplateExercises(updated);
  };

  const handleRemoveSetRow = (exIndex, setIndex) => {
    const updated = [...templateExercises];
    updated[exIndex].sets = updated[exIndex].sets.filter((_, i) => i !== setIndex);
    setTemplateExercises(updated);
  };

  const handleSetChange = (exIndex, setIndex, field, value) => {
    const updated = [...templateExercises];
    updated[exIndex].sets[setIndex][field] = Number(value);
    setTemplateExercises(updated);
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      await request('/workouts/templates', {
        method: 'POST',
        body: JSON.stringify({
          name: templateName,
          description: templateDesc,
          exercises: templateExercises.filter((ex) => ex.name.trim() !== ''),
        }),
      });
      setShowTemplateModal(false);
      setTemplateName('');
      setTemplateDesc('');
      setTemplateExercises([{ name: '', category: 'Strength', sets: [{ reps: 10, weight: 20 }] }]);
      fetchData();
    } catch (err) {
      alert('Failed to create template');
    }
  };

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await request(`/workouts/templates/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Failed to delete template');
    }
  };

  // --- Active Logging CRUD ---

  const handleStartWorkout = (template) => {
    setActiveWorkout({
      name: template ? template.name : 'Custom Session',
      date: new Date().toISOString().substring(0, 16),
      exercises: template
        ? JSON.parse(JSON.stringify(template.exercises)).map((ex) => ({
            ...ex,
            sets: ex.sets.map((s) => ({ ...s, completed: true })),
          }))
        : [{ name: '', category: 'Strength', sets: [{ reps: 10, weight: 20, completed: true }] }],
      notes: '',
      duration: 45,
    });
    setIsEditingLog(false);
    setEditingLogId(null);
    setActiveTab('active');
  };

  const handleActiveExerciseChange = (exIndex, field, value) => {
    const updated = { ...activeWorkout };
    updated.exercises[exIndex][field] = value;
    setActiveWorkout(updated);
  };

  const handleActiveAddExercise = () => {
    const updated = { ...activeWorkout };
    updated.exercises.push({
      name: '',
      category: 'Strength',
      sets: [{ reps: 10, weight: 20, completed: true }],
    });
    setActiveWorkout(updated);
  };

  const handleActiveRemoveExercise = (exIndex) => {
    const updated = { ...activeWorkout };
    updated.exercises = updated.exercises.filter((_, i) => i !== exIndex);
    setActiveWorkout(updated);
  };

  const handleActiveAddSet = (exIndex) => {
    const updated = { ...activeWorkout };
    const sets = updated.exercises[exIndex].sets;
    const lastSet = sets[sets.length - 1];
    sets.push({
      reps: lastSet ? lastSet.reps : 10,
      weight: lastSet ? lastSet.weight : 20,
      completed: true,
    });
    setActiveWorkout(updated);
  };

  const handleActiveRemoveSet = (exIndex, setIndex) => {
    const updated = { ...activeWorkout };
    updated.exercises[exIndex].sets = updated.exercises[exIndex].sets.filter((_, i) => i !== setIndex);
    setActiveWorkout(updated);
  };

  const handleActiveSetChange = (exIndex, setIndex, field, value) => {
    const updated = { ...activeWorkout };
    if (field === 'completed') {
      updated.exercises[exIndex].sets[setIndex][field] = value;
    } else {
      updated.exercises[exIndex].sets[setIndex][field] = Number(value);
    }
    setActiveWorkout(updated);
  };

  const handleSaveWorkoutLog = async () => {
    try {
      const payload = {
        name: activeWorkout.name || 'Quick Workout',
        date: new Date(activeWorkout.date),
        exercises: activeWorkout.exercises.filter((ex) => ex.name.trim() !== ''),
        notes: activeWorkout.notes,
        duration: Number(activeWorkout.duration || 0),
      };

      if (isEditingLog && editingLogId) {
        await request(`/workouts/logs/${editingLogId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await request('/workouts/logs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setActiveWorkout(null);
      setIsEditingLog(false);
      setEditingLogId(null);
      setActiveTab('logs');
      fetchData();
    } catch (err) {
      alert('Failed to save workout log');
    }
  };

  const handleEditLog = (log) => {
    setActiveWorkout({
      name: log.name,
      date: new Date(log.date).toISOString().substring(0, 16),
      exercises: JSON.parse(JSON.stringify(log.exercises)),
      notes: log.notes || '',
      duration: log.duration || 0,
    });
    setIsEditingLog(true);
    setEditingLogId(log._id);
    setActiveTab('active');
  };

  const handleDeleteLog = async (id) => {
    if (!window.confirm('Delete this workout log?')) return;
    try {
      await request(`/workouts/logs/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Failed to delete log');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white font-outfit">Workout Planner</h1>
          <p className="text-gray-400 text-sm mt-1">Design routines, log reps/sets, and review session history.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleStartWorkout(null)}
            className="flex items-center gap-2 btn-primary py-2.5 px-4 text-xs font-semibold"
          >
            <Play size={14} />
            Quick Workout
          </button>
          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center gap-2 btn-secondary py-2.5 px-4 text-xs font-semibold"
          >
            <Plus size={14} />
            Create Template
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 mb-6">
        <button
          onClick={() => setActiveTab('templates')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'templates'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          Templates ({templates.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'logs'
              ? 'border-cyan-500 text-cyan-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          History ({logs.length})
        </button>
        {activeWorkout && (
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'active'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
            {isEditingLog ? 'Edit Session' : 'Active Session'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.length === 0 ? (
                <div className="glass-panel p-8 text-center col-span-full">
                  <Dumbbell className="mx-auto text-gray-500 mb-3" size={32} />
                  <p className="text-gray-400">No workout templates created yet.</p>
                  <button
                    onClick={() => setShowTemplateModal(true)}
                    className="text-cyan-400 font-semibold text-sm hover:underline mt-2"
                  >
                    Build your first template
                  </button>
                </div>
              ) : (
                templates.map((temp) => (
                  <div key={temp._id} className="glass-card p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-100 mb-1">{temp.name}</h3>
                      <p className="text-gray-400 text-xs mb-4">{temp.description || 'No description'}</p>
                      
                      <div className="space-y-2 border-t border-white/5 pt-3 mb-6">
                        <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Exercises</p>
                        {temp.exercises.map((ex, i) => (
                          <div key={i} className="flex justify-between items-center text-xs">
                            <span className="text-gray-300 font-medium">{ex.name}</span>
                            <span className="text-gray-500">{ex.sets.length} sets</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStartWorkout(temp)}
                        className="flex-1 btn-primary py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Play size={12} className="fill-current" />
                        Start Session
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(temp._id)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-white/5 transition-all"
                        title="Delete Template"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              {logs.length === 0 ? (
                <div className="glass-panel p-8 text-center">
                  <Calendar className="mx-auto text-gray-500 mb-3" size={32} />
                  <p className="text-gray-400">No workout sessions logged yet.</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log._id} className="glass-panel p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 hover:border-white/10 transition-all duration-200">
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-xl font-bold text-white">{log.name}</h3>
                        <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-full text-xs text-gray-400">
                          <Calendar size={12} />
                          <span>{new Date(log.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-full text-xs text-gray-400">
                          <Clock size={12} />
                          <span>{log.duration} mins</span>
                        </div>
                      </div>

                      {log.notes && (
                        <p className="text-gray-400 text-xs flex items-start gap-1 bg-white/[0.02] p-3 rounded-lg border border-white/5">
                          <FileText size={12} className="shrink-0 text-cyan-400 mt-0.5" />
                          <span>{log.notes}</span>
                        </p>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-white/5 pt-4">
                        {log.exercises.map((ex, i) => (
                          <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-3 text-xs">
                            <p className="font-semibold text-cyan-400 mb-2">{ex.name}</p>
                            <div className="space-y-1">
                              {ex.sets.map((set, sIdx) => (
                                <div key={sIdx} className="flex justify-between text-gray-400 text-[10px]">
                                  <span>Set {sIdx + 1}</span>
                                  <span>{set.reps} reps @ {set.weight} kg</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex md:flex-col gap-2 shrink-0 justify-end">
                      <button
                        onClick={() => handleEditLog(log)}
                        className="flex-1 md:flex-initial btn-secondary py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Edit2 size={12} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLog(log._id)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-white/5 transition-all flex items-center justify-center"
                        title="Delete Log"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Active Logging Tab */}
          {activeTab === 'active' && activeWorkout && (
            <div className="glass-panel p-6 max-w-3xl mx-auto">
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <h3 className="text-2xl font-extrabold text-white font-outfit flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping"></span>
                  {isEditingLog ? 'Edit Workout Log' : 'Active Workout Tracker'}
                </h3>
                <button
                  onClick={() => {
                    if (window.confirm('Discard active session?')) {
                      setActiveWorkout(null);
                      setActiveTab('templates');
                    }
                  }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                      Session Name
                    </label>
                    <input
                      type="text"
                      value={activeWorkout.name}
                      onChange={(e) => setActiveWorkout({ ...activeWorkout, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                      placeholder="e.g. Legs / Push Day"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                      Duration (Minutes)
                    </label>
                    <input
                      type="number"
                      value={activeWorkout.duration}
                      onChange={(e) => setActiveWorkout({ ...activeWorkout, duration: Number(e.target.value) })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={activeWorkout.date}
                    onChange={(e) => setActiveWorkout({ ...activeWorkout, date: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  />
                </div>

                {/* Exercises Log */}
                <div className="space-y-6 pt-4 border-t border-white/5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Exercises</h4>
                    <button
                      onClick={handleActiveAddExercise}
                      className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-xs font-semibold"
                    >
                      <Plus size={12} />
                      Add Exercise
                    </button>
                  </div>

                  {activeWorkout.exercises.map((ex, exIndex) => (
                    <div key={exIndex} className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-3 relative group">
                      <button
                        onClick={() => handleActiveRemoveExercise(exIndex)}
                        className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                        title="Remove Exercise"
                      >
                        <Trash2 size={12} />
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                        <div>
                          <label className="block text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                            Exercise Name
                          </label>
                          <input
                            type="text"
                            required
                            value={ex.name}
                            onChange={(e) => handleActiveExerciseChange(exIndex, 'name', e.target.value)}
                            className="w-full bg-white/5 border border-white/15 rounded-lg py-1.5 px-3 text-white focus:outline-none focus:border-cyan-500 text-xs"
                            placeholder="Squats, Bench Press..."
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                            Category
                          </label>
                          <select
                            value={ex.category}
                            onChange={(e) => handleActiveExerciseChange(exIndex, 'category', e.target.value)}
                            className="w-full bg-white/5 border border-white/15 rounded-lg py-1.5 px-3 text-white focus:outline-none focus:border-cyan-500 text-xs"
                          >
                            <option value="Strength" className="bg-gray-900">Strength</option>
                            <option value="Cardio" className="bg-gray-900">Cardio</option>
                            <option value="Stretching" className="bg-gray-900">Stretching</option>
                          </select>
                        </div>
                      </div>

                      {/* Sets list */}
                      <div className="space-y-2 mt-3">
                        <div className="grid grid-cols-12 gap-2 text-[9px] font-semibold text-gray-500 uppercase tracking-wider px-1">
                          <span className="col-span-2">Set</span>
                          <span className="col-span-4">Reps</span>
                          <span className="col-span-4">Weight (kg)</span>
                          <span className="col-span-2 text-center">Action</span>
                        </div>

                        {ex.sets.map((set, setIndex) => (
                          <div key={setIndex} className="grid grid-cols-12 gap-2 items-center">
                            <span className="col-span-2 text-xs font-semibold text-gray-400 pl-1">
                              {setIndex + 1}
                            </span>
                            <input
                              type="number"
                              value={set.reps}
                              onChange={(e) => handleActiveSetChange(exIndex, setIndex, 'reps', e.target.value)}
                              className="col-span-4 bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs text-center focus:outline-none focus:border-cyan-500"
                            />
                            <input
                              type="number"
                              value={set.weight}
                              onChange={(e) => handleActiveSetChange(exIndex, setIndex, 'weight', e.target.value)}
                              className="col-span-4 bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs text-center focus:outline-none focus:border-cyan-500"
                            />
                            <div className="col-span-2 flex justify-center">
                              <button
                                onClick={() => handleActiveRemoveSet(exIndex, setIndex)}
                                className="p-1 text-gray-500 hover:text-red-400 rounded-lg"
                                disabled={ex.sets.length <= 1}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => handleActiveAddSet(exIndex)}
                        className="text-[10px] text-cyan-500 hover:text-cyan-400 font-bold tracking-wider uppercase mt-1 pl-1"
                      >
                        + Add Set
                      </button>
                    </div>
                  ))}
                </div>

                {/* Notes */}
                <div className="border-t border-white/5 pt-4">
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Session Notes
                  </label>
                  <textarea
                    rows="3"
                    value={activeWorkout.notes}
                    onChange={(e) => setActiveWorkout({ ...activeWorkout, notes: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                    placeholder="Log feeling, gym conditions, muscle group focus..."
                  ></textarea>
                </div>

                <button
                  onClick={handleSaveWorkoutLog}
                  className="w-full btn-primary py-3 flex items-center justify-center gap-1.5 text-sm font-bold mt-4"
                >
                  <Save size={16} />
                  {isEditingLog ? 'Save Log Edits' : 'Save Workout Log'}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl glass-panel p-8 shadow-2xl relative my-8">
            <h3 className="text-2xl font-extrabold text-white mb-2 font-outfit">Create Workout Routine Template</h3>
            <p className="text-gray-400 text-xs mb-6">Build a routine structure that you can start instantly at any time.</p>

            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Template Name
                </label>
                <input
                  type="text"
                  required
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  placeholder="e.g. Upper Body Focus / Core Blast"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={templateDesc}
                  onChange={(e) => setTemplateDesc(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm"
                  placeholder="Focusing on chest/back hypertrophy..."
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5 max-h-[300px] overflow-y-auto pr-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Exercise List</span>
                  <button
                    type="button"
                    onClick={handleAddExerciseRow}
                    className="text-cyan-400 hover:text-cyan-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Exercise
                  </button>
                </div>

                {templateExercises.map((ex, exIndex) => (
                  <div key={exIndex} className="bg-white/5 border border-white/5 rounded-xl p-3 space-y-2 relative group">
                    <button
                      type="button"
                      onClick={() => handleRemoveExerciseRow(exIndex)}
                      className="absolute top-3 right-3 text-gray-500 hover:text-red-400"
                      disabled={templateExercises.length <= 1}
                    >
                      <Trash2 size={12} />
                    </button>

                    <div className="grid grid-cols-2 gap-3 pr-6">
                      <input
                        type="text"
                        required
                        value={ex.name}
                        onChange={(e) => handleExerciseChange(exIndex, 'name', e.target.value)}
                        placeholder="Exercise (e.g. Deadlift)"
                        className="bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs focus:outline-none focus:border-cyan-500"
                      />
                      <select
                        value={ex.category}
                        onChange={(e) => handleExerciseChange(exIndex, 'category', e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-white text-xs focus:outline-none focus:border-cyan-500"
                      >
                        <option value="Strength" className="bg-gray-900">Strength</option>
                        <option value="Cardio" className="bg-gray-900">Cardio</option>
                        <option value="Stretching" className="bg-gray-900">Stretching</option>
                      </select>
                    </div>

                    {/* Sets inside template exercise */}
                    <div className="space-y-1 mt-2 pl-2 border-l border-cyan-500/20">
                      {ex.sets.map((set, setIndex) => (
                        <div key={setIndex} className="flex gap-2 items-center text-[10px]">
                          <span className="text-gray-500">Set {setIndex + 1}:</span>
                          <input
                            type="number"
                            placeholder="Reps"
                            value={set.reps}
                            onChange={(e) => handleSetChange(exIndex, setIndex, 'reps', e.target.value)}
                            className="w-12 bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white text-center"
                          />
                          <span className="text-gray-500">reps</span>
                          <input
                            type="number"
                            placeholder="Wt"
                            value={set.weight}
                            onChange={(e) => handleSetChange(exIndex, setIndex, 'weight', e.target.value)}
                            className="w-12 bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white text-center"
                          />
                          <span className="text-gray-500">kg</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSetRow(exIndex, setIndex)}
                            className="text-gray-500 hover:text-red-400 pl-1"
                            disabled={ex.sets.length <= 1}
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddSetRow(exIndex)}
                        className="text-[9px] text-cyan-400 hover:text-cyan-300 font-semibold"
                      >
                        + Add Set
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowTemplateModal(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-4 text-xs font-semibold"
                >
                  Create Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workouts;
