import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

const API_BASE = process.env.REACT_APP_API || 'http://localhost:5000';

const GoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'wellness',
    targetValue: 7,
    currentValue: 0,
    frequency: 'daily',
    dueDate: ''
  });
  const [editingGoal, setEditingGoal] = useState(null);

  useEffect(() => {
    if (auth.currentUser) {
      const q = query(
        collection(db, 'goals'),
        where('uid', '==', auth.currentUser.uid),
        orderBy('timestamp', 'desc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setGoals(data);
      });
      return () => unsubscribe();
    }
  }, []);

  const loadGoals = () => {
    // Handled by onSnapshot
  };

  const saveGoal = async () => {
    if (!newGoal.title.trim()) return;
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, 'goals'), {
        ...newGoal,
        uid: auth.currentUser.uid,
        createdAt: new Date().toISOString(),
        progress: 0,
        completed: false,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error saving goal: ", error);
    }

    setNewGoal({
      title: '',
      description: '',
      category: 'wellness',
      targetValue: 7,
      currentValue: 0,
      frequency: 'daily',
      dueDate: ''
    });
    setShowAddGoal(false);
  };

  const updateGoalProgress = async (goalId, newValue) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    try {
      const goalRef = doc(db, 'goals', goalId);
      await updateDoc(goalRef, {
        currentValue: newValue,
        progress: Math.min(100, (newValue / goal.targetValue) * 100),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error updating goal: ", error);
    }
  };

  const deleteGoal = async (goalId) => {
    try {
      await deleteDoc(doc(db, 'goals', goalId));
    } catch (error) {
      console.error("Error deleting goal: ", error);
    }
  };

  const completeGoal = async (goalId) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    try {
      const goalRef = doc(db, 'goals', goalId);
      await updateDoc(goalRef, {
        completed: true,
        completedAt: new Date().toISOString(),
        currentValue: goal.targetValue,
        progress: 100,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error completing goal: ", error);
    }
  };

  const categoryIcons = {
    wellness: '🧘',
    sleep: '😴',
    exercise: '🏃',
    mood: '😊',
    mindfulness: '🧠',
    social: '👥',
    nutrition: '🥗',
    learning: '📚'
  };

  const categoryColors = {
    wellness: 'from-green-500 to-emerald-600',
    sleep: 'from-indigo-500 to-purple-600',
    exercise: 'from-orange-500 to-red-600',
    mood: 'from-yellow-500 to-amber-600',
    mindfulness: 'from-blue-500 to-cyan-600',
    social: 'from-pink-500 to-rose-600',
    nutrition: 'from-lime-500 to-green-600',
    learning: 'from-violet-500 to-fuchsia-600'
  };

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 animate-gradient-shift"></div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }}></div>

      {/* Floating Orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/30 rounded-full blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>

      <div className="relative z-10 p-8">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-5xl font-bold text-white mb-2 flex items-center gap-3">
                <span className="text-6xl">🎯</span>
                Wellness Goals
              </h1>
              <p className="text-white/70 text-lg">Track your mental health and wellness objectives</p>
            </div>
            <Link
              to="/dashboard"
              className="bg-white/10 backdrop-blur-md text-white px-6 py-3 rounded-full font-semibold border border-white/20 hover:bg-white/20 transition-all duration-300"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20">
              <div className="text-3xl mb-2">🎯</div>
              <div className="text-3xl font-bold text-white">{activeGoals.length}</div>
              <div className="text-white/70 text-sm">Active Goals</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20">
              <div className="text-3xl mb-2">✅</div>
              <div className="text-3xl font-bold text-white">{completedGoals.length}</div>
              <div className="text-white/70 text-sm">Completed</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20">
              <div className="text-3xl mb-2">📈</div>
              <div className="text-3xl font-bold text-white">
                {activeGoals.length > 0
                  ? Math.round(activeGoals.reduce((sum, g) => sum + (g.progress || 0), 0) / activeGoals.length)
                  : 0}%
              </div>
              <div className="text-white/70 text-sm">Avg Progress</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20">
              <div className="text-3xl mb-2">🔥</div>
              <div className="text-3xl font-bold text-white">
                {activeGoals.filter(g => (g.progress || 0) > 50).length}
              </div>
              <div className="text-white/70 text-sm">On Track</div>
            </div>
          </div>

          {/* Add Goal Button */}
          <button
            onClick={() => setShowAddGoal(!showAddGoal)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 mb-8"
          >
            ➕ Create New Goal
          </button>

          {/* Add Goal Form */}
          {showAddGoal && (
            <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 mb-8 animate-fadeInUp">
              <h2 className="text-2xl font-bold text-white mb-6">Create Wellness Goal</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white/80 font-semibold mb-2">Goal Title</label>
                  <input
                    type="text"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    placeholder="e.g., Sleep 8 hours daily"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-semibold mb-2">Category</label>
                  <select
                    value={newGoal.category}
                    onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="wellness">🧘 Wellness</option>
                    <option value="sleep">😴 Sleep</option>
                    <option value="exercise">🏃 Exercise</option>
                    <option value="mood">😊 Mood</option>
                    <option value="mindfulness">🧠 Mindfulness</option>
                    <option value="social">👥 Social</option>
                    <option value="nutrition">🥗 Nutrition</option>
                    <option value="learning">📚 Learning</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-white/80 font-semibold mb-2">Description</label>
                  <textarea
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                    placeholder="Describe your goal..."
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-semibold mb-2">Target Value</label>
                  <input
                    type="number"
                    value={newGoal.targetValue}
                    onChange={(e) => setNewGoal({ ...newGoal, targetValue: parseInt(e.target.value) || 0 })}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-semibold mb-2">Frequency</label>
                  <select
                    value={newGoal.frequency}
                    onChange={(e) => setNewGoal({ ...newGoal, frequency: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button
                  onClick={saveGoal}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:from-green-600 hover:to-emerald-700 transition-all duration-300"
                >
                  ✅ Save Goal
                </button>
                <button
                  onClick={() => setShowAddGoal(false)}
                  className="bg-white/10 border border-white/20 text-white px-8 py-3 rounded-xl font-bold hover:bg-white/20 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Active Goals */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-6">Active Goals</h2>
            {activeGoals.length === 0 ? (
              <div className="bg-white/10 backdrop-blur-xl p-12 rounded-3xl border border-white/20 text-center">
                <div className="text-6xl mb-4">🎯</div>
                <p className="text-white/70 text-lg">No active goals yet. Create your first wellness goal!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeGoals.map((goal) => (
                  <div
                    key={goal.id}
                    className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/20 hover:bg-white/20 transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`text-4xl p-3 rounded-2xl bg-gradient-to-r ${categoryColors[goal.category]} bg-opacity-20`}>
                        {categoryIcons[goal.category]}
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="text-white/50 hover:text-red-400 transition-colors"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-2">{goal.title}</h3>
                    <p className="text-white/60 text-sm mb-4">{goal.description}</p>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-white/70 mb-2">
                        <span>Progress</span>
                        <span>{Math.round(goal.progress || 0)}%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div
                          className={`bg-gradient-to-r ${categoryColors[goal.category]} h-3 rounded-full transition-all duration-500`}
                          style={{ width: `${goal.progress || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Current vs Target */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-center flex-1">
                        <div className="text-2xl font-bold text-white">{goal.currentValue || 0}</div>
                        <div className="text-xs text-white/60">Current</div>
                      </div>
                      <div className="text-white/50">/</div>
                      <div className="text-center flex-1">
                        <div className="text-2xl font-bold text-white">{goal.targetValue}</div>
                        <div className="text-xs text-white/60">Target</div>
                      </div>
                    </div>

                    {/* Update Progress */}
                    <div className="flex gap-2 mb-4">
                      <button
                        onClick={() => updateGoalProgress(goal.id, Math.max(0, (goal.currentValue || 0) - 1))}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={goal.currentValue || 0}
                        onChange={(e) => updateGoalProgress(goal.id, parseInt(e.target.value) || 0)}
                        className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => updateGoalProgress(goal.id, (goal.currentValue || 0) + 1)}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all"
                      >
                        +
                      </button>
                    </div>

                    {/* Complete Button */}
                    <button
                      onClick={() => completeGoal(goal.id)}
                      className={`w-full bg-gradient-to-r ${categoryColors[goal.category]} text-white py-3 rounded-xl font-bold hover:shadow-xl transition-all duration-300 transform hover:scale-105`}
                    >
                      ✅ Mark Complete
                    </button>

                    {/* Frequency Badge */}
                    <div className="mt-3 text-center">
                      <span className="inline-block bg-white/20 text-white/80 text-xs px-3 py-1 rounded-full">
                        {goal.frequency}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed Goals */}
          {completedGoals.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-white mb-6">Completed Goals 🎉</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedGoals.map((goal) => (
                  <div
                    key={goal.id}
                    className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-green-500/50 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 bg-green-500/20 text-green-400 px-4 py-1 rounded-bl-2xl text-sm font-bold">
                      ✓ Completed
                    </div>
                    <div className="text-4xl mb-4 opacity-70">{categoryIcons[goal.category]}</div>
                    <h3 className="text-xl font-bold text-white/90 mb-2">{goal.title}</h3>
                    <p className="text-white/50 text-sm mb-3">{goal.description}</p>
                    <div className="text-white/60 text-xs">
                      Completed: {new Date(goal.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Motivational Section */}
        <div className="max-w-7xl mx-auto mt-8">
          <div className="bg-gradient-to-r from-blue-600/30 to-purple-600/30 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
            <h2 className="text-3xl font-bold text-white mb-4">Keep Going! 💪</h2>
            <p className="text-white/70 text-lg mb-6">
              "Setting goals is the first step in turning the invisible into the visible." - Tony Robbins
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/10 p-4 rounded-2xl">
                <div className="text-2xl mb-2">🎯</div>
                <p className="text-white/80 text-sm">Set specific, measurable goals</p>
              </div>
              <div className="bg-white/10 p-4 rounded-2xl">
                <div className="text-2xl mb-2">📅</div>
                <p className="text-white/80 text-sm">Track progress daily</p>
              </div>
              <div className="bg-white/10 p-4 rounded-2xl">
                <div className="text-2xl mb-2">🎉</div>
                <p className="text-white/80 text-sm">Celebrate small wins</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoalsPage;



