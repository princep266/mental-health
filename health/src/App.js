import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { collection, addDoc, query, where, orderBy, getDocs, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

// Import components
import HomePage from './components/HomePage';

import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import AnalyticsPage from './components/AnalyticsPage';
import GoalsPage from './components/GoalsPage';
import ProfilePage from './components/ProfilePage';

const API_BASE = process.env.REACT_APP_API || 'http://localhost:5000';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem('user');
  return user ? children : <Navigate to="/login" />;
};

// Mood Tracker Component
const MoodTracker = () => {
  const [mood, setMood] = useState('🙂');
  const [note, setNote] = useState('');
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (auth.currentUser) {
      const q = query(
        collection(db, 'mood_logs'),
        where('uid', '==', auth.currentUser.uid),
        orderBy('timestamp', 'asc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setLogs(data);
      });
      return () => unsubscribe();
    }
  }, []);

  const loadMoodLogs = async () => {
    // Firestore uses onSnapshot, so this is handled in useEffect
  };

  const saveMood = async () => {
    if (!mood) return;
    if (!auth.currentUser) {
      setMessage('Please log in to save data.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      await addDoc(collection(db, 'mood_logs'), {
        uid: auth.currentUser.uid,
        mood,
        note,
        timestamp: new Date().toISOString()
      });

      setNote('');
      setMessage('Mood saved successfully! 🎉');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving mood:', error);
      setMessage('Error saving mood. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const moodToScore = (m) => ({ '😢': 1, '😟': 2, '😐': 3, '🙂': 4, '😃': 5 }[m] || 3);
  const data = logs.slice(-14).map((m, i) => ({
    idx: i + 1,
    score: moodToScore(m.mood),
    date: new Date(m.timestamp).toLocaleDateString(),
    mood: m.mood
  }));

  const moodStats = {
    total: logs.length,
    average: logs.length > 0 ? (logs.reduce((sum, log) => sum + moodToScore(log.mood), 0) / logs.length).toFixed(1) : 0,
    today: logs.length > 0 ? logs[logs.length - 1]?.mood : 'No data'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Mood Tracker</h1>
          <p className="text-gray-600">Track your daily mood and emotional patterns</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Entries</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{moodStats.total}</p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Average Mood</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{moodStats.average}/5</p>
              </div>
              <div className="text-3xl">📈</div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Today's Mood</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{moodStats.today}</p>
              </div>
              <div className="text-3xl">😊</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Mood Input */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How are you feeling today?</h2>

            {message && (
              <div className={`mb-4 p-3 rounded-lg ${message.includes('successfully')
                ? 'bg-green-100 text-green-700 border border-green-200'
                : 'bg-red-100 text-red-700 border border-red-200'
                }`}>
                {message}
              </div>
            )}

            <div className="flex gap-4 text-4xl mb-6 justify-center">
              {['😃', '🙂', '😐', '😟', '😢'].map((m, idx) => (
                <button
                  key={m}
                  className={`hover:scale-110 transition-all duration-200 p-2 rounded-full ${mood === m
                    ? 'scale-125 ring-4 ring-blue-200 animate-bounce bg-blue-50'
                    : 'opacity-70 hover:opacity-100 hover:bg-gray-50'
                    }`}
                  onClick={() => setMood(m)}
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  {m}
                </button>
              ))}
            </div>

            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Add a note about your mood (optional)"
              className="w-full border rounded-lg px-4 py-3 mb-4 h-24 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <button
              onClick={saveMood}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Save Mood'}
            </button>
          </div>

          {/* Mood Chart */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Mood Trend (Last 14 Days)</h2>
            {data.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.7} />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis
                      dataKey="idx"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      domain={[1, 5]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                      formatter={(value, name, props) => [
                        `${value}/5 (${props.payload.mood})`,
                        'Mood Score'
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#3B82F6"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#3B82F6' }}
                      activeDot={{ r: 6, fill: '#1D4ED8' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-4xl mb-4">📊</div>
                  <p>No mood data yet. Start tracking your mood!</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Entries */}
        {logs.length > 0 && (
          <div className="mt-8 bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Mood Entries</h2>
            <div className="space-y-4">
              {logs.slice(-5).reverse().map((log, index) => (
                <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{log.mood}</span>
                    <div>
                      <p className="font-medium text-gray-900">
                        {new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString()}
                      </p>
                      {log.note && (
                        <p className="text-gray-600 text-sm mt-1">{log.note}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    Score: {moodToScore(log.mood)}/5
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Sleep & Lifestyle Component
const SleepLifestyle = () => {
  const [sleep, setSleep] = useState('7.0');
  const [exercise, setExercise] = useState('30');
  const [diet, setDiet] = useState('Average');
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (auth.currentUser) {
      const q = query(
        collection(db, 'sleep_logs'),
        where('uid', '==', auth.currentUser.uid),
        orderBy('timestamp', 'asc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setLogs(data);
      });
      return () => unsubscribe();
    }
  }, []);

  const save = async () => {
    if (!auth.currentUser) return;
    try {
      await addDoc(collection(db, 'sleep_logs'), {
        uid: auth.currentUser.uid,
        sleep_hours: parseFloat(sleep || '0'),
        exercise_mins: parseInt(exercise || '0'),
        diet_quality: diet,
        timestamp: new Date().toISOString()
      });
      // onSnapshot updates the list automatically
    } catch (e) {
      console.error("Error saving sleep log:", e);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Sleep & Lifestyle</h1>
          <p className="text-gray-600">Track your sleep patterns and lifestyle habits</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Daily Log</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sleep Hours</label>
                <input
                  value={sleep}
                  onChange={e => setSleep(e.target.value)}
                  type="number"
                  step="0.1"
                  placeholder="e.g. 7.5"
                  className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Exercise (minutes)</label>
                <input
                  value={exercise}
                  onChange={e => setExercise(e.target.value)}
                  type="number"
                  placeholder="e.g. 30"
                  className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Diet Quality</label>
                <select
                  value={diet}
                  onChange={e => setDiet(e.target.value)}
                  className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option>Poor</option>
                  <option>Average</option>
                  <option>Good</option>
                  <option>Excellent</option>
                </select>
              </div>
              <button
                onClick={save}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Save Entry
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Sleep & Exercise Trends</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={logs.map((x, i) => ({ idx: i + 1, sleep: x.sleep_hours, exercise: x.exercise_mins }))} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="idx" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sleep" fill="#3B82F6" name="Sleep (hrs)" />
                  <Bar dataKey="exercise" fill="#8B5CF6" name="Exercise (mins)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Coping Tools Component
const CopingTools = () => {
  const [selectedExercise, setSelectedExercise] = useState('box');
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('Ready');
  const [remaining, setRemaining] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [entry, setEntry] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [journalEntries, setJournalEntries] = useState([]);
  const [activeTab, setActiveTab] = useState('exercises');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    if (auth.currentUser) {
      const q = query(
        collection(db, 'journal_entries'),
        where('uid', '==', auth.currentUser.uid),
        orderBy('timestamp', 'desc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setJournalEntries(data);
      });
      return () => unsubscribe();
    }
  }, []);

  const exercises = {
    // Breathing Exercises
    box: {
      name: 'Box Breathing',
      description: 'Equal breathing for balance and calm',
      type: 'breathing',
      pattern: [4, 4, 4, 4],
      phases: ['Inhale', 'Hold', 'Exhale', 'Hold'],
      icon: '📦',
      color: 'from-blue-400 to-blue-600',
      benefit: 'Reduces stress and improves focus',
      instructions: ['Sit comfortably', 'Breathe through your nose', 'Follow the timer', 'Repeat for 5-10 minutes']
    },
    '478': {
      name: '4-7-8 Breathing',
      description: 'Relaxation technique for sleep',
      type: 'breathing',
      pattern: [4, 7, 8],
      phases: ['Inhale', 'Hold', 'Exhale'],
      icon: '😴',
      color: 'from-purple-400 to-purple-600',
      benefit: 'Promotes relaxation and sleep',
      instructions: ['Lie down or sit', 'Place tongue behind teeth', 'Exhale completely first', 'Repeat 4 cycles']
    },

    // Physical Exercises
    progressive: {
      name: 'Progressive Relaxation',
      description: 'Tense and release muscle groups',
      type: 'physical',
      pattern: [5, 10, 5],
      phases: ['Tense', 'Hold', 'Release'],
      icon: '💪',
      color: 'from-red-400 to-pink-600',
      benefit: 'Releases physical tension and stress',
      instructions: ['Start with feet', 'Tense each muscle group', 'Hold for 5 seconds', 'Release and relax', 'Move up your body']
    },
    stretching: {
      name: 'Gentle Stretching',
      description: 'Simple stretches to release tension',
      type: 'physical',
      pattern: [30, 10, 30],
      phases: ['Stretch', 'Hold', 'Rest'],
      icon: '🤸',
      color: 'from-green-400 to-emerald-600',
      benefit: 'Reduces muscle tension and improves mood',
      instructions: ['Neck rolls', 'Shoulder shrugs', 'Side bends', 'Gentle twists', 'Hold each 30 seconds']
    },
    walking: {
      name: 'Mindful Walking',
      description: 'Walking meditation for clarity',
      type: 'physical',
      pattern: [60, 60, 60],
      phases: ['Walk', 'Observe', 'Breathe'],
      icon: '🚶',
      color: 'from-teal-400 to-cyan-600',
      benefit: 'Combines movement with mindfulness',
      instructions: ['Walk slowly', 'Notice each step', 'Feel your feet', 'Observe surroundings', '10-15 minutes']
    },

    // Mindfulness Exercises
    bodyscan: {
      name: 'Body Scan',
      description: 'Awareness of body sensations',
      type: 'mindfulness',
      pattern: [60, 60, 60],
      phases: ['Focus', 'Scan', 'Release'],
      icon: '🧘‍♀️',
      color: 'from-indigo-400 to-purple-600',
      benefit: 'Increases body awareness and relaxation',
      instructions: ['Lie down comfortably', 'Start at your toes', 'Notice sensations', 'Move up slowly', '10-20 minutes']
    },
    visualization: {
      name: 'Guided Visualization',
      description: 'Imagine peaceful scenes',
      type: 'mindfulness',
      pattern: [120, 120, 60],
      phases: ['Imagine', 'Explore', 'Return'],
      icon: '🌅',
      color: 'from-orange-400 to-red-500',
      benefit: 'Reduces anxiety and promotes calm',
      instructions: ['Close your eyes', 'Picture peaceful place', 'Engage all senses', 'Stay present', '5-10 minutes']
    },
    gratitude: {
      name: 'Gratitude Practice',
      description: 'Focus on positive aspects',
      type: 'mindfulness',
      pattern: [60, 60, 60],
      phases: ['Reflect', 'Appreciate', 'Feel'],
      icon: '🙏',
      color: 'from-yellow-400 to-amber-500',
      benefit: 'Improves mood and reduces depression',
      instructions: ['Think of 3 things', 'Why are you grateful?', 'Feel the gratitude', 'Write them down', 'Daily practice']
    },

    // Relaxation Techniques
    autogenic: {
      name: 'Autogenic Training',
      description: 'Self-induced relaxation',
      type: 'relaxation',
      pattern: [30, 30, 30],
      phases: ['Warmth', 'Heaviness', 'Calm'],
      icon: '☀️',
      color: 'from-pink-400 to-rose-600',
      benefit: 'Deep relaxation and stress relief',
      instructions: ['Sit or lie down', 'Focus on warmth', 'Feel heaviness', 'Repeat phrases', '10-15 minutes']
    },
    grounding: {
      name: '5-4-3-2-1 Grounding',
      description: 'Sensory awareness technique',
      type: 'relaxation',
      pattern: [30, 30, 30],
      phases: ['See', 'Touch', 'Hear'],
      icon: '🌍',
      color: 'from-lime-400 to-green-600',
      benefit: 'Reduces anxiety and panic',
      instructions: ['5 things you see', '4 things you touch', '3 things you hear', '2 things you smell', '1 thing you taste']
    },
    loving: {
      name: 'Loving-Kindness',
      description: 'Compassion meditation',
      type: 'relaxation',
      pattern: [60, 60, 60],
      phases: ['Self', 'Others', 'All'],
      icon: '💖',
      color: 'from-fuchsia-400 to-pink-600',
      benefit: 'Increases positive emotions and reduces depression',
      instructions: ['Start with yourself', 'Extend to loved ones', 'Include difficult people', 'Wish them well', '10-15 minutes']
    },
    music: {
      name: 'Music Therapy',
      description: 'Listening to calming music',
      type: 'relaxation',
      pattern: [180, 180, 60],
      phases: ['Listen', 'Feel', 'Reflect'],
      icon: '🎵',
      color: 'from-violet-400 to-purple-600',
      benefit: 'Reduces stress and improves mood',
      instructions: ['Choose calming music', 'Close your eyes', 'Focus on sounds', 'Let emotions flow', '10-20 minutes']
    }
  };

  useEffect(() => {
    let interval;
    if (running) {
      const exercise = exercises[selectedExercise];
      const totalSteps = exercise.pattern.length;

      interval = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1) {
            setCurrentStep(step => {
              const nextStep = (step + 1) % totalSteps;
              setPhase(exercise.phases[nextStep]);
              return nextStep;
            });
            return exercise.pattern[currentStep];
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [running, currentStep, selectedExercise]);

  const startBreathing = () => {
    const exercise = exercises[selectedExercise];
    setRunning(true);
    setCurrentStep(0);
    setPhase(exercise.phases[0]);
    setRemaining(exercise.pattern[0]);
  };

  const stopBreathing = () => {
    setRunning(false);
    setPhase('Ready');
    setRemaining(0);
    setCurrentStep(0);
  };

  const saveJournal = async () => {
    if (!entry.trim()) return;
    if (!auth.currentUser) {
      setSavedMsg('Please log in to save entry.');
      setTimeout(() => setSavedMsg(''), 3000);
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, 'journal_entries'), {
        uid: auth.currentUser.uid,
        user: 'You',
        text: entry,
        timestamp: new Date().toISOString()
      });
      setEntry('');
      setSavedMsg('Entry saved successfully!');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (e) {
      console.error("Error saving journal:", e);
      setSavedMsg('Error saving entry.');
    } finally { setSaving(false); }
  };

  const currentExercise = exercises[selectedExercise];

  // Filter exercises by type
  const filteredExercises = Object.entries(exercises).filter(([key, ex]) =>
    filterType === 'all' || ex.type === filterType
  );

  const scale = phase === 'Inhale' || phase === 'Tense' || phase === 'Stretch' || phase === 'Walk' || phase === 'Focus' || phase === 'Imagine' || phase === 'Reflect' || phase === 'Warmth' || phase === 'See' || phase === 'Self' || phase === 'Listen' ? 1.4 :
    phase === 'Exhale' || phase === 'Release' || phase === 'Rest' || phase === 'Breathe' ? 0.7 : 1.0;
  const opacity = phase === 'Hold' || phase === 'Observe' || phase === 'Scan' || phase === 'Explore' || phase === 'Appreciate' || phase === 'Heaviness' || phase === 'Touch' || phase === 'Others' || phase === 'Feel' ? 0.8 : 1.0;
  const rotation = running ? (currentStep * 90) : 0;

  const getGuidance = () => {
    const phaseGuidance = {
      // Breathing
      'Inhale': 'Breathe in slowly through your nose...',
      'Exhale': 'Breathe out gently through your mouth...',
      'Hold': 'Hold your breath... stay calm...',
      // Physical
      'Tense': 'Tighten the muscle group...',
      'Release': 'Let go completely and feel the relaxation...',
      'Stretch': 'Gently stretch, feeling the tension release...',
      'Rest': 'Relax and breathe normally...',
      'Walk': 'Take slow, mindful steps...',
      'Observe': 'Notice your surroundings without judgment...',
      'Breathe': 'Focus on your natural breath...',
      // Mindfulness
      'Focus': 'Bring your attention to this moment...',
      'Scan': 'Notice sensations without changing them...',
      'Imagine': 'Visualize your peaceful place...',
      'Explore': 'Engage all your senses...',
      'Return': 'Slowly come back to the present...',
      'Reflect': 'Think about what you\'re grateful for...',
      'Appreciate': 'Feel the warmth of gratitude...',
      'Feel': 'Allow yourself to experience the emotion...',
      // Relaxation
      'Warmth': 'Feel warmth spreading through your body...',
      'Heaviness': 'Notice the pleasant heaviness...',
      'Calm': 'Experience deep peace and relaxation...',
      'See': 'Identify things around you...',
      'Touch': 'Feel textures and surfaces...',
      'Hear': 'Listen to sounds near and far...',
      'Self': 'Send loving-kindness to yourself...',
      'Others': 'Extend compassion to others...',
      'All': 'Wish well-being for all beings...',
      'Listen': 'Immerse yourself in the music...'
    };
    return phaseGuidance[phase] || `Click Start to begin your ${currentExercise.type} exercise`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-3 animate-fadeInUp">Wellness Exercises</h1>
          <p className="text-gray-600 text-lg">Evidence-based exercises to reduce stress, anxiety, and depression</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl p-1 shadow-lg">
            <button
              onClick={() => setActiveTab('exercises')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${activeTab === 'exercises'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              🧘 Exercises
            </button>
            <button
              onClick={() => setActiveTab('journaling')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${activeTab === 'journaling'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              📝 Journaling
            </button>
          </div>
        </div>

        {/* Exercises Tab */}
        {activeTab === 'exercises' && (
          <div className="animate-fadeInUp">
            {/* Category Filters */}
            <div className="mb-6 flex justify-center flex-wrap gap-3">
              {[
                { key: 'all', label: 'All Exercises', icon: '🌟' },
                { key: 'breathing', label: 'Breathing', icon: '🌬️' },
                { key: 'physical', label: 'Physical', icon: '💪' },
                { key: 'mindfulness', label: 'Mindfulness', icon: '🧘‍♀️' },
                { key: 'relaxation', label: 'Relaxation', icon: '☮️' }
              ].map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => setFilterType(key)}
                  className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${filterType === key
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-gray-50 shadow'
                    }`}
                >
                  {icon} {label}
                </button>
              ))}
            </div>

            {/* Exercise Selection Grid */}
            <div className="mb-4 text-center">
              <h2 className="text-2xl font-bold text-gray-800">
                {filterType === 'all' ? 'All Exercises' :
                  filterType === 'breathing' ? 'Breathing Exercises' :
                    filterType === 'physical' ? 'Physical Exercises' :
                      filterType === 'mindfulness' ? 'Mindfulness Exercises' :
                        'Relaxation Techniques'}
                <span className="text-sm text-gray-500 ml-2">({filteredExercises.length})</span>
              </h2>
            </div>
            <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
              {filteredExercises.map(([key, exercise]) => (
                <button
                  key={key}
                  onClick={() => {
                    setSelectedExercise(key);
                    stopBreathing();
                  }}
                  className={`p-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${selectedExercise === key
                    ? `bg-gradient-to-br ${exercise.color} text-white shadow-xl scale-105`
                    : 'bg-white text-gray-700 shadow-lg hover:shadow-xl'
                    }`}
                >
                  <div className="text-3xl mb-2">{exercise.icon}</div>
                  <div className="font-semibold text-sm">{exercise.name}</div>
                </button>
              ))}
            </div>

            {/* Main Breathing Exercise Area */}
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Visualization */}
              <div className="bg-white p-8 rounded-2xl shadow-xl">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{currentExercise.name}</h2>
                <p className="text-gray-600 mb-6">{currentExercise.description}</p>

                {/* Animated Circle */}
                <div className="h-80 flex flex-col items-center justify-center">
                  <div className="relative">
                    {/* Outer rings */}
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${currentExercise.color} opacity-10 animate-ping`}
                      style={{ animationDuration: '3s' }} />
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${currentExercise.color} opacity-20`}
                      style={{ transform: `scale(${scale * 1.2})`, transition: 'transform 1s ease-in-out' }} />

                    {/* Main breathing circle */}
                    <div
                      className={`w-48 h-48 rounded-full bg-gradient-to-br ${currentExercise.color} shadow-2xl flex items-center justify-center`}
                      style={{
                        transform: `scale(${scale}) rotate(${rotation}deg)`,
                        opacity: opacity,
                        transition: 'all 1s ease-in-out'
                      }}
                    >
                      <div className="text-white text-center">
                        <div className="text-6xl font-bold mb-2">{remaining || '•'}</div>
                        <div className="text-xl font-semibold">{phase}</div>
                      </div>
                    </div>
                  </div>

                  {/* Guidance Text */}
                  <div className="mt-8 text-center">
                    <p className="text-lg font-medium text-gray-700 mb-2">{getGuidance()}</p>
                    {running && (
                      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span>Exercise in progress</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex gap-4 justify-center mt-6">
                  {!running ? (
                    <button
                      className={`px-8 py-4 bg-gradient-to-r ${currentExercise.color} text-white rounded-xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105`}
                      onClick={startBreathing}
                    >
                      ▶️ Start Exercise
                    </button>
                  ) : (
                    <button
                      className="px-8 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      onClick={stopBreathing}
                    >
                      ⏹️ Stop
                    </button>
                  )}
                </div>
              </div>

              {/* Exercise Info */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Benefits</h3>
                  <p className="text-gray-700 mb-4">{currentExercise.benefit}</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <span>Reduces anxiety and stress</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Improves focus and clarity</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                      <span>Promotes relaxation</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">📋 Pattern</h3>
                  <div className="flex items-center gap-2 mb-4">
                    {currentExercise.phases.map((phase, idx) => (
                      <div key={idx} className="flex-1">
                        <div className={`p-3 rounded-lg text-center ${currentStep === idx && running
                          ? `bg-gradient-to-br ${currentExercise.color} text-white`
                          : 'bg-gray-100 text-gray-700'
                          }`}>
                          <div className="text-xs font-semibold mb-1">{phase}</div>
                          <div className="text-lg font-bold">{currentExercise.pattern[idx]}s</div>
                        </div>
                        {idx < currentExercise.phases.length - 1 && (
                          <div className="text-center text-gray-400 text-xs mt-1">→</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-2xl border-2 border-blue-200">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">📝 Instructions</h3>
                  <ul className="space-y-2 text-sm text-gray-700">
                    {currentExercise.instructions && currentExercise.instructions.map((instruction, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-500 mt-0.5 font-bold">{idx + 1}.</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border-2 border-purple-200">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">🎯 Exercise Type</h3>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r ${currentExercise.color} text-white`}>
                      {currentExercise.type === 'breathing' ? '🌬️ Breathing' :
                        currentExercise.type === 'physical' ? '💪 Physical' :
                          currentExercise.type === 'mindfulness' ? '🧘‍♀️ Mindfulness' :
                            '☮️ Relaxation'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {currentExercise.type === 'breathing' ? 'Controlled breathing to calm the nervous system' :
                      currentExercise.type === 'physical' ? 'Body-based exercises to release tension' :
                        currentExercise.type === 'mindfulness' ? 'Awareness practices for mental clarity' :
                          'Techniques to induce deep relaxation'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Journaling Tab */}
        {activeTab === 'journaling' && (
          <div className="animate-fadeInUp">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Journal Entry */}
              <div className="bg-white p-8 rounded-2xl shadow-xl">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">📝 Write Your Thoughts</h2>

                {savedMsg && (
                  <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg animate-fadeInUp">
                    ✓ {savedMsg}
                  </div>
                )}

                <textarea
                  value={entry}
                  onChange={e => setEntry(e.target.value)}
                  className="w-full h-64 border-2 border-gray-200 rounded-xl p-4 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  placeholder="Write your thoughts, feelings, or reflections... Express yourself freely and honestly."
                />

                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">
                    {entry.length} characters
                  </div>
                  <button
                    onClick={saveJournal}
                    disabled={saving || !entry.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {saving ? '💾 Saving...' : '💾 Save Entry'}
                  </button>
                </div>

                {/* Journal Prompts */}
                <div className="mt-6 p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl">
                  <h3 className="font-semibold text-gray-900 mb-3">💡 Journal Prompts</h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <button
                      onClick={() => setEntry('Today I felt grateful for...')}
                      className="block w-full text-left p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      • Today I felt grateful for...
                    </button>
                    <button
                      onClick={() => setEntry('What challenged me today was...')}
                      className="block w-full text-left p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      • What challenged me today was...
                    </button>
                    <button
                      onClick={() => setEntry('I am proud of myself for...')}
                      className="block w-full text-left p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      • I am proud of myself for...
                    </button>
                    <button
                      onClick={() => setEntry('Tomorrow I hope to...')}
                      className="block w-full text-left p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      • Tomorrow I hope to...
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Entries */}
              <div className="bg-white p-8 rounded-2xl shadow-xl">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">📚 Recent Entries</h2>
                {journalEntries.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {journalEntries.map((entry, idx) => (
                      <div key={idx} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors animate-fadeInUp">
                        <div className="text-xs text-gray-500 mb-2">
                          {new Date(entry.timestamp).toLocaleString()}
                        </div>
                        <div className="text-gray-700 line-clamp-3">{entry.text}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-5xl mb-4">📖</div>
                    <p>No journal entries yet.</p>
                    <p className="text-sm mt-2">Start writing to see your entries here!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Assessment Component with Chart Generation
const Assessment = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(Array(21).fill(null)); // DASS-21 has 21 questions
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [charts, setCharts] = useState(null);
  const [isGeneratingCharts, setIsGeneratingCharts] = useState(false);

  // DASS-21 Questions (21 items)
  // Categories: (s) = stress, (a) = anxiety, (d) = depression
  const questions = [
    { text: 'I found it hard to wind down', category: 'stress', indicator: 's' },
    { text: 'I was aware of dryness of my mouth', category: 'anxiety', indicator: 'a' },
    { text: 'I couldn\'t seem to experience any positive feeling at all', category: 'depression', indicator: 'd' },
    { text: 'I experienced breathing difficulty (e.g. excessively rapid breathing, breathlessness in the absence of physical exertion)', category: 'anxiety', indicator: 'a' },
    { text: 'I found it difficult to work up the initiative to do things', category: 'depression', indicator: 'd' },
    { text: 'I tended to over-react to situations', category: 'stress', indicator: 's' },
    { text: 'I experienced trembling (e.g. in the hands)', category: 'anxiety', indicator: 'a' },
    { text: 'I felt that I was using a lot of nervous energy', category: 'stress', indicator: 's' },
    { text: 'I was worried about situations in which I might panic and make a fool of myself', category: 'anxiety', indicator: 'a' },
    { text: 'I felt that I had nothing to look forward to', category: 'depression', indicator: 'd' },
    { text: 'I found myself getting agitated', category: 'stress', indicator: 's' },
    { text: 'I found it difficult to relax', category: 'stress', indicator: 's' },
    { text: 'I felt down-hearted and blue', category: 'depression', indicator: 'd' },
    { text: 'I was intolerant of anything that kept me from getting on with what I was doing', category: 'stress', indicator: 's' },
    { text: 'I felt I was close to panic', category: 'anxiety', indicator: 'a' },
    { text: 'I was unable to become enthusiastic about anything', category: 'depression', indicator: 'd' },
    { text: 'I felt I wasn\'t worth much as a person', category: 'depression', indicator: 'd' },
    { text: 'I felt that I was rather touchy', category: 'stress', indicator: 's' },
    { text: 'I was aware of the action of my heart in the absence of physical exertion (e.g. sense of heart rate increase, heart missing a beat)', category: 'anxiety', indicator: 'a' },
    { text: 'I felt scared without any good reason', category: 'anxiety', indicator: 'a' },
    { text: 'I felt that life was meaningless', category: 'depression', indicator: 'd' }
  ];

  // DASS-21 Rating Scale: 0-3
  const options = [
    { value: 0, label: 'Did not apply to me at all', color: 'bg-green-100 text-green-800 hover:bg-green-200' },
    { value: 1, label: 'Applied to me to some degree, or some of the time', color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' },
    { value: 2, label: 'Applied to me to a considerable degree, or a good part of the time', color: 'bg-orange-100 text-orange-800 hover:bg-orange-200' },
    { value: 3, label: 'Applied to me very much, or most of the time', color: 'bg-red-100 text-red-800 hover:bg-red-200' }
  ];

  const calculateResults = () => {
    // DASS-21 scoring: Each subscale has 7 items
    // Depression: indices 2, 4, 9, 12, 15, 16, 20
    // Anxiety: indices 1, 3, 6, 8, 14, 18, 19
    // Stress: indices 0, 5, 7, 10, 11, 13, 17

    const depressionIndices = [2, 4, 9, 12, 15, 16, 20];
    const anxietyIndices = [1, 3, 6, 8, 14, 18, 19];
    const stressIndices = [0, 5, 7, 10, 11, 13, 17];

    const depressionScore = depressionIndices.reduce((sum, idx) => sum + (answers[idx] || 0), 0) * 2; // Multiply by 2 for DASS-21
    const anxietyScore = anxietyIndices.reduce((sum, idx) => sum + (answers[idx] || 0), 0) * 2; // Multiply by 2 for DASS-21
    const stressScore = stressIndices.reduce((sum, idx) => sum + (answers[idx] || 0), 0) * 2; // Multiply by 2 for DASS-21

    // DASS-21 Severity Levels (according to official DASS-21 Severity Ratings table)
    // Note: These functions expect CONVERTED scores (raw score * 2), which use the 0-42 range
    // DASS-21 Severity Ratings Table:
    // - Depression: Normal (0-9), Mild (10-13), Moderate (14-20), Severe (21-27), Extremely Severe (28+)
    // - Anxiety: Normal (0-7), Mild (8-9), Moderate (10-14), Severe (15-19), Extremely Severe (20+)
    // - Stress: Normal (0-14), Mild (15-18), Moderate (19-25), Severe (26-33), Extremely Severe (34+)
    const getDepressionSeverity = (score) => {
      // score is already converted (0-42 range)
      if (score <= 9) return 'Normal';
      if (score <= 13) return 'Mild';
      if (score <= 20) return 'Moderate';
      if (score <= 27) return 'Severe';
      return 'Extremely Severe';
    };

    const getAnxietySeverity = (score) => {
      // score is already converted (0-42 range)
      if (score <= 7) return 'Normal';
      if (score <= 9) return 'Mild';
      if (score <= 14) return 'Moderate';
      if (score <= 19) return 'Severe';
      return 'Extremely Severe';
    };

    const getStressSeverity = (score) => {
      // score is already converted (0-42 range)
      if (score <= 14) return 'Normal';
      if (score <= 18) return 'Mild';
      if (score <= 25) return 'Moderate';
      if (score <= 33) return 'Severe';
      return 'Extremely Severe';
    };

    return {
      depression: {
        score: depressionScore, // Converted score (0-42) for severity ratings
        rawScore: depressionScore / 2, // Raw DASS-21 score (0-21) for display
        severity: getDepressionSeverity(depressionScore),
        maxScore: 21 // DASS-21 actual maximum
      },
      anxiety: {
        score: anxietyScore, // Converted score (0-42) for severity ratings
        rawScore: anxietyScore / 2, // Raw DASS-21 score (0-21) for display
        severity: getAnxietySeverity(anxietyScore),
        maxScore: 21 // DASS-21 actual maximum
      },
      stress: {
        score: stressScore, // Converted score (0-42) for severity ratings
        rawScore: stressScore / 2, // Raw DASS-21 score (0-21) for display
        severity: getStressSeverity(stressScore),
        maxScore: 21 // DASS-21 actual maximum
      }
    };
  };

  const generateCharts = async (results) => {
    setIsGeneratingCharts(true);
    try {
      const response = await fetch(`${API_BASE}/charts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          depression_score: results.depression.rawScore, // Send raw score (0-21) for chart display
          anxiety_score: results.anxiety.rawScore,
          stress_score: results.stress.rawScore
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.charts) {
          setCharts(data.charts);
        }
      }
    } catch (error) {
      console.error('Error generating charts:', error);
    } finally {
      setIsGeneratingCharts(false);
    }
  };

  const handleAnswer = (value) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = value;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
      const results = calculateResults();
      generateCharts(results);
    }
  };

  const saveAssessment = async () => {
    if (!auth.currentUser) return;
    setIsLoading(true);
    try {
      const results = calculateResults();
      await addDoc(collection(db, 'assessments'), {
        uid: auth.currentUser.uid,
        type: 'DASS-21',
        answers,
        results,
        timestamp: new Date().toISOString()
      });
      // Charts are still generated via backend for now if needed, or we can just save results
    } catch (error) {
      console.error('Error saving assessment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (showResults) {
    const results = calculateResults();

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Assessment Complete! 🎉</h1>
            <p className="text-gray-600">Here are your results and personalized recommendations</p>
          </div>

          {/* Results Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Depression (DASS-21)</h3>
              <div className="text-3xl font-bold text-red-600 mb-2">{Math.round(results.depression.rawScore)}/{results.depression.maxScore}</div>
              <div className="text-sm text-gray-600 mb-4">{results.depression.severity}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(results.depression.rawScore / results.depression.maxScore) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Anxiety (DASS-21)</h3>
              <div className="text-3xl font-bold text-amber-600 mb-2">{Math.round(results.anxiety.rawScore)}/{results.anxiety.maxScore}</div>
              <div className="text-sm text-gray-600 mb-4">{results.anxiety.severity}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(results.anxiety.rawScore / results.anxiety.maxScore) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Stress (DASS-21)</h3>
              <div className="text-3xl font-bold text-purple-600 mb-2">{Math.round(results.stress.rawScore)}/{results.stress.maxScore}</div>
              <div className="text-sm text-gray-600 mb-4">{results.stress.severity}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(results.stress.rawScore / results.stress.maxScore) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Generated Charts */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Assessment Results Charts</h2>
            {isGeneratingCharts ? (
              <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Generating personalized charts...</p>
              </div>
            ) : charts ? (
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Depression Chart</h3>
                  <img
                    src={charts.depression}
                    alt="Depression Assessment Chart"
                    className="w-full h-auto rounded-lg"
                    onError={(e) => {
                      console.error('Error loading depression chart:', e);
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Anxiety Chart</h3>
                  <img
                    src={charts.anxiety}
                    alt="Anxiety Assessment Chart"
                    className="w-full h-auto rounded-lg"
                    onError={(e) => {
                      console.error('Error loading anxiety chart:', e);
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Stress Chart</h3>
                  <img
                    src={charts.stress}
                    alt="Stress Assessment Chart"
                    className="w-full h-auto rounded-lg"
                    onError={(e) => {
                      console.error('Error loading stress chart:', e);
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
                <p className="text-gray-600 mb-4">Charts could not be generated. Please try again.</p>
                <button
                  onClick={() => generateCharts(results)}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300"
                >
                  Retry Chart Generation
                </button>
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="bg-white p-8 rounded-2xl shadow-lg mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Personalized Recommendations</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">For Depression</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Maintain regular sleep schedule</li>
                  <li>• Engage in physical activity daily</li>
                  <li>• Practice mindfulness and meditation</li>
                  <li>• Stay connected with loved ones</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">For Anxiety</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Practice deep breathing exercises</li>
                  <li>• Limit caffeine and alcohol intake</li>
                  <li>• Try progressive muscle relaxation</li>
                  <li>• Consider therapy or counseling</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">For Stress</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Practice time management</li>
                  <li>• Set realistic goals and boundaries</li>
                  <li>• Engage in hobbies and relaxation</li>
                  <li>• Consider stress management techniques</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={saveAssessment}
              disabled={isLoading}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Results'}
            </button>
            <button
              onClick={() => {
                setCurrentQuestion(0);
                setShowResults(false);
                setAnswers(Array(21).fill(null));
                setCharts(null);
              }}
              className="bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl border border-gray-300"
            >
              Take Assessment Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Get category info
  const getCategoryIcon = (category) => {
    const icons = {
      depression: '😔',
      anxiety: '😰',
      stress: '😓'
    };
    return icons[category] || '📝';
  };

  const getCategoryColor = (category) => {
    const colors = {
      depression: 'from-red-500 to-pink-500',
      anxiety: 'from-yellow-500 to-orange-500',
      stress: 'from-purple-500 to-indigo-500'
    };
    return colors[category] || 'from-blue-500 to-purple-500';
  };

  const currentCategory = questions[currentQuestion].category;

  const goToPrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8 relative overflow-hidden">
      {/* Subtle Background Decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-20 -left-20 w-96 h-96 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 -right-20 w-96 h-96 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Professional Header */}
        <div className="text-center mb-10 md:mb-14 animate-fadeInUp">
          <div className="inline-flex items-center gap-2 mb-5 px-5 py-2.5 bg-white rounded-full shadow-sm border border-gray-200">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-gray-700 text-sm font-medium">DASS-21 Assessment</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            How have you been feeling?
          </h1>
          <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Please read each statement and select the option that indicates how much the statement applied to you <span className="font-semibold text-gray-900">over the past week</span>
          </p>
        </div>

        {/* Elegant Progress Header */}
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200 mb-6 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                <span className="text-3xl">{getCategoryIcon(currentCategory)}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Question {currentQuestion + 1} of {questions.length}</p>
                <p className={`text-sm font-semibold bg-gradient-to-r ${getCategoryColor(currentCategory)} bg-clip-text text-transparent capitalize`}>
                  {currentCategory} Assessment
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</p>
              <p className="text-xs text-gray-500 font-medium">Complete</p>
            </div>
          </div>

          {/* Elegant Progress Bar */}
          <div className="relative w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getCategoryColor(currentCategory)} rounded-full transition-all duration-700 ease-out`}
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer"></div>
            </div>
          </div>
        </div>

        {/* Main Question Card */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-gray-200 mb-6 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>

          {/* Question Text */}
          <div className="mb-10 text-center">
            <div className="mb-3">
              <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-gray-100 text-gray-700">
                Question {currentQuestion + 1} of {questions.length} ({questions[currentQuestion].indicator.toUpperCase()})
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-semibold text-gray-900 leading-relaxed">
              {questions[currentQuestion].text}
            </h2>
          </div>

          {/* Professional Answer Options */}
          <div className="space-y-3 mb-8 max-w-3xl mx-auto">
            {options.map((option, idx) => {
              const isSelected = answers[currentQuestion] === option.value;
              const colorClasses = {
                0: { bg: 'bg-emerald-50', border: 'border-emerald-200', hover: 'hover:bg-emerald-100', selected: 'bg-emerald-100 border-emerald-400' },
                1: { bg: 'bg-amber-50', border: 'border-amber-200', hover: 'hover:bg-amber-100', selected: 'bg-amber-100 border-amber-400' },
                2: { bg: 'bg-orange-50', border: 'border-orange-200', hover: 'hover:bg-orange-100', selected: 'bg-orange-100 border-orange-400' },
                3: { bg: 'bg-red-50', border: 'border-red-200', hover: 'hover:bg-red-100', selected: 'bg-red-100 border-red-400' }
              };
              const colors = colorClasses[option.value];

              return (
                <button
                  key={option.value}
                  onClick={() => handleAnswer(option.value)}
                  className={`group relative w-full p-5 md:p-6 rounded-2xl text-left transition-all duration-300 border-2 ${isSelected
                    ? `${colors.selected} shadow-md`
                    : `${colors.bg} ${colors.border} ${colors.hover} hover:shadow-md`
                    }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Number Badge */}
                    <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-all duration-300 ${isSelected
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg scale-110'
                      : 'bg-white text-gray-700 shadow-sm group-hover:shadow-md'
                      }`}>
                      {isSelected ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </div>

                    {/* Option Label */}
                    <div className="flex-1">
                      <p className={`font-semibold text-base md:text-lg transition-colors ${isSelected ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                        {option.label}
                      </p>
                    </div>

                    {/* Selection Checkmark */}
                    {isSelected && (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center animate-fadeInUp">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Professional Navigation */}
          <div className="pt-8 border-t border-gray-200">
            {/* Helper text when no answer selected */}
            {(answers[currentQuestion] === undefined || answers[currentQuestion] === null) && (
              <div className="mb-4 text-center">
                <p className="text-sm text-gray-500 font-medium">Please select an answer to continue</p>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <button
                onClick={goToPrevious}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2 px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-md disabled:hover:shadow-none"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="hidden sm:inline">Previous</span>
              </button>

              {/* Progress Dots */}
              <div className="flex items-center gap-2">
                {[...Array(Math.ceil(questions.length / 5))].map((_, i) => {
                  const isActive = Math.floor(currentQuestion / 5) === i;
                  const isPassed = Math.floor(currentQuestion / 5) > i;
                  return (
                    <div
                      key={i}
                      className={`h-2 rounded-full transition-all duration-300 ${isActive ? 'w-8 bg-gradient-to-r from-indigo-500 to-purple-500' :
                        isPassed ? 'w-2 bg-gray-400' :
                          'w-2 bg-gray-200'
                        }`}
                    />
                  );
                })}
              </div>

              <button
                onClick={handleNext}
                disabled={answers[currentQuestion] === undefined || answers[currentQuestion] === null}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${answers[currentQuestion] === undefined || answers[currentQuestion] === null
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl'
                  }`}
              >
                <span>{currentQuestion === questions.length - 1 ? 'Complete Assessment' : 'Next Question'}</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Friendly Help Text */}
        <div className="text-center animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-sm border border-gray-200">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-gray-600 font-medium">Take your time and answer honestly for accurate results</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Camera Mood Tracker Component
const CameraMoodTracker = () => {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [videoRef, setVideoRef] = useState(null);
  const [canvasRef, setCanvasRef] = useState(null);
  const [detectedMood, setDetectedMood] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [moodLogs, setMoodLogs] = useState([]);
  const [message, setMessage] = useState('');
  const [liveMoodData, setLiveMoodData] = useState([]);
  const [autoSave, setAutoSave] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const [analysisInterval, setAnalysisInterval] = useState(null);

  useEffect(() => {
    if (auth.currentUser) {
      const q = query(
        collection(db, 'mood_logs'),
        where('uid', '==', auth.currentUser.uid),
        orderBy('timestamp', 'asc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setMoodLogs(data);
      });
      return () => unsubscribe();
    }
  }, []);

  const loadMoodLogs = async () => {
    // Handled by onSnapshot
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: 'user'
        }
      });

      if (videoRef) {
        videoRef.srcObject = stream;
        videoRef.play();
        setIsCameraOn(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setMessage('Camera access denied. Please allow camera permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef && videoRef.srcObject) {
      const tracks = videoRef.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.srcObject = null;
    }
    setIsCameraOn(false);
    setDetectedMood(null);
    stopContinuousAnalysis();
  };

  const startContinuousAnalysis = () => {
    if (continuousMode) return;

    setContinuousMode(true);
    setMessage('Continuous analysis started - analyzing every 5 seconds...');

    const interval = setInterval(() => {
      if (isCameraOn && !isAnalyzing) {
        captureAndAnalyze();
      }
    }, 5000); // Analyze every 5 seconds

    setAnalysisInterval(interval);
  };

  const stopContinuousAnalysis = () => {
    if (analysisInterval) {
      clearInterval(analysisInterval);
      setAnalysisInterval(null);
    }
    setContinuousMode(false);
    setMessage('Continuous analysis stopped');
  };

  const captureAndAnalyze = async () => {
    if (!videoRef || !canvasRef) return;

    setIsAnalyzing(true);
    setMessage('Analyzing your expression...');

    try {
      // Capture frame from video
      const canvas = canvasRef;
      const ctx = canvas.getContext('2d');
      canvas.width = videoRef.videoWidth;
      canvas.height = videoRef.videoHeight;
      ctx.drawImage(videoRef, 0, 0);

      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);

      // Send to backend for emotion analysis
      const response = await fetch(`${API_BASE}/analyze_emotion`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: imageData })
      });

      if (response.ok) {
        const result = await response.json();
        const emotions = result.emotions || {};

        // Map emotions to mood emojis
        const moodMapping = {
          'happy': '😃',
          'sad': '😢',
          'angry': '😠',
          'fear': '😰',
          'surprise': '😲',
          'neutral': '😐',
          'disgust': '🤢'
        };

        // Find the emotion with highest confidence
        const dominantEmotion = Object.keys(emotions).reduce((a, b) =>
          emotions[a] > emotions[b] ? a : b
        );

        const detectedMoodEmoji = moodMapping[dominantEmotion] || '😐';
        const newMood = {
          emotion: dominantEmotion,
          emoji: detectedMoodEmoji,
          confidence: emotions[dominantEmotion],
          allEmotions: emotions,
          timestamp: new Date().toISOString()
        };

        setDetectedMood(newMood);

        // Auto-save if enabled
        if (autoSave) {
          await saveDetectedMood(newMood);
        }

        setMessage(`Detected: ${dominantEmotion} (${Math.round(emotions[dominantEmotion] * 100)}% confidence)`);
      } else {
        throw new Error('Analysis failed');
      }
    } catch (error) {
      console.error('Error analyzing emotion:', error);
      setMessage('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveDetectedMood = async (moodData = null) => {
    const moodToSave = moodData || detectedMood;
    if (!moodToSave) return;
    if (!auth.currentUser) {
      setMessage('Please log in to save data.');
      return;
    }

    try {
      await addDoc(collection(db, 'mood_logs'), {
        uid: auth.currentUser.uid,
        mood: moodToSave.emoji,
        note: `Camera detected: ${moodToSave.emotion} (${Math.round(moodToSave.confidence * 100)}% confidence)`,
        source: 'camera',
        timestamp: new Date().toISOString()
      });

      // Update live mood data for real-time graph
      const newLiveData = {
        idx: liveMoodData.length + 1,
        score: moodToScore(moodToSave.emoji),
        mood: moodToSave.emoji,
        emotion: moodToSave.emotion,
        confidence: moodToSave.confidence,
        timestamp: new Date().toISOString(),
        time: new Date().toLocaleTimeString()
      };

      setLiveMoodData(prev => [...prev.slice(-19), newLiveData]); // Keep last 20 entries

      if (!moodData) { // Only show message for manual saves
        setMessage('Mood saved successfully! 🎉');
        setTimeout(() => setMessage(''), 3000);
        setDetectedMood(null);
      }
    } catch (error) {
      console.error('Error saving mood:', error);
      setMessage('Error saving mood. Please try again.');
    }
  };

  const moodToScore = (m) => ({ '😢': 1, '😟': 2, '😐': 3, '🙂': 4, '😃': 5 }[m] || 3);
  const data = moodLogs.slice(-7).map((m, i) => ({
    idx: i + 1,
    score: moodToScore(m.mood),
    date: new Date(m.timestamp).toLocaleDateString(),
    mood: m.mood
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Camera Mood Tracker</h1>
          <p className="text-gray-600">Use your camera to detect and track your mood automatically</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Camera Section */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Camera Analysis</h2>

            {message && (
              <div className={`mb-4 p-3 rounded-lg ${message.includes('successfully')
                ? 'bg-green-100 text-green-700 border border-green-200'
                : message.includes('Error') || message.includes('failed')
                  ? 'bg-red-100 text-red-700 border border-red-200'
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
                }`}>
                {message}
              </div>
            )}

            {/* Control Toggles */}
            <div className="mb-4 space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700">Auto-save detected moods</span>
                  <span className="text-xs text-gray-500">(Live graph updates)</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSave}
                    onChange={(e) => setAutoSave(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700">Continuous analysis</span>
                  <span className="text-xs text-gray-500">(Every 5 seconds)</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={continuousMode}
                    onChange={(e) => {
                      if (e.target.checked) {
                        startContinuousAnalysis();
                      } else {
                        stopContinuousAnalysis();
                      }
                    }}
                    disabled={!isCameraOn}
                    className="sr-only peer"
                  />
                  <div className={`w-11 h-6 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 ${!isCameraOn ? 'bg-gray-200' : 'bg-gray-200'}`}></div>
                </label>
              </div>
            </div>

            {/* Video Feed */}
            <div className="relative mb-6">
              <video
                ref={setVideoRef}
                className="w-full h-64 bg-gray-200 rounded-lg object-cover"
                style={{ display: isCameraOn ? 'block' : 'none' }}
                muted
              />
              {!isCameraOn && (
                <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📷</div>
                    <p className="text-gray-600">Camera is off</p>
                  </div>
                </div>
              )}

              {/* Hidden canvas for capturing frames */}
              <canvas
                ref={setCanvasRef}
                style={{ display: 'none' }}
              />
            </div>

            {/* Camera Controls */}
            <div className="flex gap-4 mb-6">
              {!isCameraOn ? (
                <button
                  onClick={startCamera}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  📷 Start Camera
                </button>
              ) : (
                <>
                  <button
                    onClick={captureAndAnalyze}
                    disabled={isAnalyzing}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
                  >
                    {isAnalyzing ? 'Analyzing...' : '🔍 Analyze Mood'}
                  </button>
                  <button
                    onClick={stopCamera}
                    className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    🛑 Stop Camera
                  </button>
                </>
              )}
            </div>

            {/* Detected Mood Display */}
            {detectedMood && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg border border-purple-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Mood</h3>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-6xl">{detectedMood.emoji}</div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900 capitalize">{detectedMood.emotion}</div>
                    <div className="text-sm text-gray-600">
                      {Math.round(detectedMood.confidence * 100)}% confidence
                    </div>
                  </div>
                </div>

                {/* Emotion Breakdown */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Emotion Breakdown:</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(detectedMood.allEmotions).map(([emotion, confidence]) => (
                      <div key={emotion} className="flex justify-between">
                        <span className="capitalize">{emotion}:</span>
                        <span>{Math.round(confidence * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={saveDetectedMood}
                  className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  💾 Save This Mood
                </button>
              </div>
            )}
          </div>

          {/* Live Mood Chart */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Live Mood Graph</h2>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span>Camera Moods</span>
                {liveMoodData.length > 0 && (
                  <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                    {liveMoodData.length} entries
                  </span>
                )}
              </div>
            </div>

            {liveMoodData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveMoodData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="liveMoodGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.8} />
                        <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.2} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis
                      dataKey="time"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      domain={[1, 5]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                      formatter={(value, name, props) => [
                        `${value}/5 (${props.payload.mood})`,
                        'Mood Score'
                      ]}
                      labelFormatter={(label, payload) => {
                        if (payload && payload[0]) {
                          return `Time: ${payload[0].payload.time}`;
                        }
                        return label;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#8B5CF6"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#8B5CF6', stroke: '#7C3AED', strokeWidth: 2 }}
                      activeDot={{ r: 7, fill: '#7C3AED', stroke: '#8B5CF6', strokeWidth: 2 }}
                      animationDuration={500}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-4xl mb-4">📊</div>
                  <p>No live mood data yet.</p>
                  <p className="text-sm mt-2">Enable auto-save and start analyzing your mood!</p>
                </div>
              </div>
            )}

            {/* Live Stats */}
            {liveMoodData.length > 0 && (
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{liveMoodData.length}</div>
                  <div className="text-xs text-purple-600">Total Detections</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {liveMoodData.length > 0 ? (liveMoodData.reduce((sum, item) => sum + item.score, 0) / liveMoodData.length).toFixed(1) : '0'}
                  </div>
                  <div className="text-xs text-blue-600">Avg Score</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {liveMoodData.length > 0 ? liveMoodData[liveMoodData.length - 1].mood : '—'}
                  </div>
                  <div className="text-xs text-green-600">Latest Mood</div>
                </div>
              </div>
            )}

            {/* Recent Camera Moods */}
            {moodLogs.filter(log => log.source === 'camera').length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Camera Moods</h3>
                <div className="space-y-2">
                  {moodLogs
                    .filter(log => log.source === 'camera')
                    .slice(-3)
                    .reverse()
                    .map((log, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{log.mood}</span>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {new Date(log.timestamp).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-600">{log.note}</p>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          Score: {moodToScore(log.mood)}/5
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Community Component
const Community = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/community`);
      if (response.ok) {
        const data = await response.json();
        // Sort by timestamp (newest first)
        const sortedPosts = data.sort((a, b) =>
          new Date(b.timestamp) - new Date(a.timestamp)
        );
        setPosts(sortedPosts);
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      setMessage('Error loading posts. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePost = async () => {
    if (!newPost.trim()) {
      setMessage('Please write something before posting.');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setIsPosting(true);
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/community`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user: user?.name || 'Anonymous',
          text: newPost.trim()
        })
      });

      if (response.ok) {
        const newPostData = await response.json();
        setPosts(prev => [newPostData, ...prev]);
        setNewPost('');
        setMessage('Post shared successfully! 🎉');
        setTimeout(() => setMessage(''), 3000);
      } else {
        throw new Error('Failed to post');
      }
    } catch (error) {
      console.error('Error posting:', error);
      setMessage('Error posting. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setIsPosting(false);
    }
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) {
      return 'Just now';
    } else if (diffMinutes < 60) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getInitials = (name) => {
    if (!name) return 'A';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-purple-500 to-purple-600',
      'from-pink-500 to-pink-600',
      'from-indigo-500 to-indigo-600',
      'from-teal-500 to-teal-600',
      'from-orange-500 to-orange-600',
      'from-green-500 to-green-600',
      'from-red-500 to-red-600'
    ];
    if (!name) return colors[0];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Enhanced Header */}
        <div className="mb-8 text-center animate-fadeInUp">
          <div className="inline-flex items-center gap-2 mb-4 px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-200">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-gray-700 text-sm font-medium">Community Support</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
            Community
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Connect with others on their mental health journey. Share your story, offer support, and find encouragement.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          {/* Enhanced Community Posts Section */}
          <div className="lg:col-span-2 bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Community Posts</h2>
                <p className="text-sm text-gray-500 mt-1">{posts.length} {posts.length === 1 ? 'post' : 'posts'}</p>
              </div>
              <button
                onClick={loadPosts}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
              >
                <svg className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>

            {message && (
              <div className={`mb-6 p-4 rounded-xl border-2 animate-fadeInUp ${message.includes('successfully')
                ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 border-green-200'
                : 'bg-gradient-to-r from-red-50 to-rose-50 text-red-800 border-red-200'
                }`}>
                <div className="flex items-center gap-2">
                  {message.includes('successfully') ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  <span className="font-medium">{message}</span>
                </div>
              </div>
            )}

            {isLoading && posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-blue-600 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <p className="mt-4 text-gray-600 font-medium">Loading posts...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16 animate-fadeInUp">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-6">
                  <span className="text-4xl">💬</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-600 mb-6">Be the first to share your story and inspire others!</p>
                <Link
                  to="/assessment"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Start the Conversation
                </Link>
              </div>
            ) : (
              <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: '#93c5fd #f3f4f6' }}>
                {posts.map((post, index) => (
                  <div
                    key={post.id}
                    className="group p-6 bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl hover:border-blue-300 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-fadeInUp"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`relative w-14 h-14 bg-gradient-to-br ${getAvatarColor(post.user)} rounded-2xl flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                        {getInitials(post.user)}
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <div className="font-bold text-gray-900 text-lg">{post.user}</div>
                          {post.user === (user?.name || 'Anonymous') && (
                            <span className="px-3 py-1 text-xs font-bold bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-md">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{formatTimeAgo(post.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-gray-700 whitespace-pre-wrap break-words leading-relaxed text-base mb-4">
                      {post.text}
                    </div>
                    <div className="flex items-center gap-6 pt-4 border-t border-gray-200">
                      <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300 group/btn">
                        <svg className="w-5 h-5 group-hover/btn:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        <span>Support</span>
                      </button>
                      <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all duration-300 group/btn">
                        <svg className="w-5 h-5 group-hover/btn:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span>Reply</span>
                      </button>
                      <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all duration-300 group/btn ml-auto">
                        <svg className="w-5 h-5 group-hover/btn:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Enhanced Share Your Story Section */}
          <div className="bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 animate-fadeInUp sticky top-8" style={{ animationDelay: '0.2s' }}>
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Share Your Story</h2>
              </div>
              <p className="text-sm text-gray-600">Your voice matters. Share your journey and inspire others.</p>
            </div>

            {!user && (
              <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm text-yellow-800">
                    <p className="font-semibold mb-1">Posting as Anonymous</p>
                    <p>Want to use your name? <Link to="/login" className="font-bold underline hover:text-yellow-900">Login here</Link></p>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-4">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                className="w-full h-40 border-2 border-gray-300 rounded-xl p-4 resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-400"
                placeholder="Share your experience, progress, or words of encouragement..."
                maxLength={500}
              />
              <div className="flex items-center justify-between mt-2">
                <span className={`text-xs font-medium ${newPost.length > 450 ? 'text-red-500' :
                  newPost.length > 400 ? 'text-orange-500' :
                    'text-gray-500'
                  }`}>
                  {newPost.length}/500 characters
                </span>
                {newPost.length > 0 && (
                  <button
                    onClick={() => setNewPost('')}
                    className="text-xs text-gray-500 hover:text-red-500 font-medium transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={handlePost}
              disabled={isPosting || !newPost.trim()}
              className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transform hover:scale-105 disabled:hover:scale-100 mb-6"
            >
              {isPosting ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-3 border-white border-t-transparent"></div>
                  <span>Posting...</span>
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  <span>Post to Community</span>
                </>
              )}
            </button>

            <div className="p-5 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-2xl border-2 border-blue-100">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">💡</span>
                <h3 className="text-base font-bold text-gray-900">Tips for posting</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">✓</span>
                  <span>Share your experiences and progress</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">✓</span>
                  <span>Offer encouragement to others</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 mt-0.5">✓</span>
                  <span>Be respectful and supportive</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-500 mt-0.5">✓</span>
                  <span>Keep posts positive and helpful</span>
                </li>
              </ul>
            </div>

            {/* Community Stats */}
            <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Active Community</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{posts.length}</p>
                  <p className="text-xs text-gray-500">Total Posts</p>
                </div>
                <div className="text-4xl">🌟</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/mood" element={
          <ProtectedRoute>
            <MoodTracker />
          </ProtectedRoute>
        } />
        <Route path="/sleep" element={
          <ProtectedRoute>
            <SleepLifestyle />
          </ProtectedRoute>
        } />
        <Route path="/coping" element={
          <ProtectedRoute>
            <CopingTools />
          </ProtectedRoute>
        } />
        <Route path="/assessment" element={
          <ProtectedRoute>
            <Assessment />
          </ProtectedRoute>
        } />
        <Route path="/community" element={
          <ProtectedRoute>
            <Community />
          </ProtectedRoute>
        } />
        <Route path="/camera" element={
          <ProtectedRoute>
            <CameraMoodTracker />
          </ProtectedRoute>
        } />
        <Route path="/analytics" element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        } />
        <Route path="/goals" element={
          <ProtectedRoute>
            <GoalsPage />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;