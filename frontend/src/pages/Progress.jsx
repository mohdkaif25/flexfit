import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  Plus,
  Scale,
  Activity,
  Trash2,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

const Progress = () => {
  const { request } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showLogModal, setShowLogModal] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [weight, setWeight] = useState(75.5);
  const [chest, setChest] = useState(0);
  const [waist, setWaist] = useState(0);
  const [hips, setHips] = useState(0);
  const [biceps, setBiceps] = useState(0);
  const [thighs, setThighs] = useState(0);

  const fetchProgressLogs = async () => {
    try {
      setLoading(true);
      const res = await request('/progress');
      setLogs(res);
    } catch (err) {
      console.error('Error fetching progress logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgressLogs();
  }, []);

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    try {
      await request('/progress', {
        method: 'POST',
        body: JSON.stringify({
          date: new Date(date),
          weight: Number(weight),
          measurements: {
            chest: Number(chest),
            waist: Number(waist),
            hips: Number(hips),
            biceps: Number(biceps),
            thighs: Number(thighs),
          },
        }),
      });
      setShowLogModal(false);
      fetchProgressLogs();
    } catch (err) {
      alert('Failed to log progress');
    }
  };

  const handleDeleteLog = async (id) => {
    if (!window.confirm('Delete this progress log?')) return;
    try {
      await request(`/progress/${id}`, { method: 'DELETE' });
      fetchProgressLogs();
    } catch (err) {
      alert('Failed to delete log');
    }
  };

  // Format date for chart axis
  const chartData = logs.map((log) => ({
    ...log,
    formattedDate: new Date(log.date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    }),
    Chest: log.measurements?.chest || 0,
    Waist: log.measurements?.waist || 0,
    Hips: log.measurements?.hips || 0,
    Biceps: log.measurements?.biceps || 0,
    Thighs: log.measurements?.thighs || 0,
  }));

  const latestLog = logs.length > 0 ? logs[logs.length - 1] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white font-outfit">Progress Tracker</h1>
          <p className="text-gray-400 text-sm mt-1">Log body weight, tape measurements, and visualize trends over time.</p>
        </div>
        <button
          onClick={() => setShowLogModal(true)}
          className="flex items-center gap-2 btn-primary py-2.5 px-4 text-xs font-semibold self-start md:self-auto"
        >
          <Plus size={14} />
          Log Measurements
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Main Weight & Body Tape Charts */}
          {logs.length === 0 ? (
            <div className="glass-panel p-12 text-center max-w-lg mx-auto">
              <TrendingUp className="mx-auto text-gray-500 mb-3" size={36} />
              <h3 className="text-lg font-bold text-gray-300">No progress logged yet</h3>
              <p className="text-gray-400 text-xs mt-1">Submit your weight and measurements to visualize your progress charts.</p>
              <button
                onClick={() => setShowLogModal(true)}
                className="text-violet-400 font-semibold text-xs hover:underline mt-3 block mx-auto"
              >
                Log your initial stats
              </button>
            </div>
          ) : (
            <>
              {/* Latest Stats Panel */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="glass-panel p-4 text-center">
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Weight</p>
                  <p className="text-2xl font-bold font-outfit text-white mt-1">{latestLog?.weight} kg</p>
                </div>
                <div className="glass-panel p-4 text-center">
                  <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">Chest</p>
                  <p className="text-2xl font-bold font-outfit text-cyan-300 mt-1">{latestLog?.measurements?.chest || 0} cm</p>
                </div>
                <div className="glass-panel p-4 text-center">
                  <p className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider">Waist</p>
                  <p className="text-2xl font-bold font-outfit text-yellow-300 mt-1">{latestLog?.measurements?.waist || 0} cm</p>
                </div>
                <div className="glass-panel p-4 text-center">
                  <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">Hips</p>
                  <p className="text-2xl font-bold font-outfit text-rose-300 mt-1">{latestLog?.measurements?.hips || 0} cm</p>
                </div>
                <div className="glass-panel p-4 text-center">
                  <p className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">Biceps</p>
                  <p className="text-2xl font-bold font-outfit text-violet-300 mt-1">{latestLog?.measurements?.biceps || 0} cm</p>
                </div>
                <div className="glass-panel p-4 text-center">
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Thighs</p>
                  <p className="text-2xl font-bold font-outfit text-emerald-300 mt-1">{latestLog?.measurements?.thighs || 0} cm</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weight Trend Chart */}
                <div className="glass-panel p-5">
                  <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
                    <Scale size={18} className="text-violet-400" /> Weight Progress Trend
                  </h3>
                  <div className="w-full h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="weightGrad" cx="0" cy="0" r="1" gp="true">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="formattedDate" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                        <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} domain={['dataMin - 2', 'dataMax + 2']} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                        <Area type="monotone" dataKey="weight" name="Weight (kg)" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#weightGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Tape Measurements Trend Chart */}
                <div className="glass-panel p-5">
                  <h3 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
                    <Activity size={18} className="text-cyan-400" /> Body Tape Measurements (cm)
                  </h3>
                  <div className="w-full h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="formattedDate" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                        <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Line type="monotone" dataKey="Chest" stroke="#22d3ee" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Waist" stroke="#fbbf24" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Hips" stroke="#f43f5e" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Biceps" stroke="#a78bfa" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="Thighs" stroke="#34d399" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Progress Log History List */}
              <div className="glass-panel p-5">
                <h3 className="text-lg font-bold text-gray-200 mb-4">Measurement Log History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-gray-500 uppercase tracking-wider">
                        <th className="pb-3 pr-2">Date</th>
                        <th className="pb-3 pr-2">Weight</th>
                        <th className="pb-3 pr-2">Chest</th>
                        <th className="pb-3 pr-2">Waist</th>
                        <th className="pb-3 pr-2">Hips</th>
                        <th className="pb-3 pr-2">Biceps</th>
                        <th className="pb-3 pr-2">Thighs</th>
                        <th className="pb-3 text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-gray-300">
                      {logs.slice().reverse().map((log) => (
                        <tr key={log._id} className="hover:bg-white/[0.02]">
                          <td className="py-3 font-semibold text-white">
                            {new Date(log.date).toLocaleDateString()}
                          </td>
                          <td className="py-3">{log.weight} kg</td>
                          <td className="py-3">{log.measurements?.chest || '-'} cm</td>
                          <td className="py-3">{log.measurements?.waist || '-'} cm</td>
                          <td className="py-3">{log.measurements?.hips || '-'} cm</td>
                          <td className="py-3">{log.measurements?.biceps || '-'} cm</td>
                          <td className="py-3">{log.measurements?.thighs || '-'} cm</td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => handleDeleteLog(log._id)}
                              className="text-gray-500 hover:text-red-400 transition-colors p-1"
                              title="Delete Entry"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Log Measurements Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md glass-panel p-8 shadow-2xl relative my-8">
            <h3 className="text-2xl font-extrabold text-white mb-2 font-outfit">Log Body Stats</h3>
            <p className="text-gray-400 text-xs mb-6">Enter details for daily tracking to update progress charts.</p>

            <form onSubmit={handleLogSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Log Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-violet-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Body Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-violet-500 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/5">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                  Body Tape Measurements (Optional - cm)
                </span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-medium text-gray-500 mb-1">Chest</label>
                    <input
                      type="number"
                      value={chest}
                      onChange={(e) => setChest(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-medium text-gray-500 mb-1">Waist</label>
                    <input
                      type="number"
                      value={waist}
                      onChange={(e) => setWaist(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-medium text-gray-500 mb-1">Hips</label>
                    <input
                      type="number"
                      value={hips}
                      onChange={(e) => setHips(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-medium text-gray-500 mb-1">Biceps</label>
                    <input
                      type="number"
                      value={biceps}
                      onChange={(e) => setBiceps(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-medium text-gray-500 mb-1">Thighs</label>
                  <input
                    type="number"
                    value={thighs}
                    onChange={(e) => setThighs(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs max-w-[190px]"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-4 text-xs font-semibold"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Progress;
