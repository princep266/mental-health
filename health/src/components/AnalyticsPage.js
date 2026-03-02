import React, { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API || 'http://localhost:5000';

const AnalyticsPage = () => {
  const [moodData, setMoodData] = useState([]);
  const [sleepData, setSleepData] = useState([]);
  const [assessmentData, setAssessmentData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week'); // week, month, year
  const [activeView, setActiveView] = useState('overview'); // overview, detailed

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      // Load mood data
      const moodRes = await fetch(`${API_BASE}/mood`);
      if (moodRes.ok) {
        const moods = await moodRes.json();
        setMoodData(moods);
      }

      // Load sleep data
      const sleepRes = await fetch(`${API_BASE}/sleep`);
      if (sleepRes.ok) {
        const sleep = await sleepRes.json();
        setSleepData(sleep);
      }

      // Load assessment data
      const assessmentRes = await fetch(`${API_BASE}/assessments`);
      if (assessmentRes.ok) {
        const assessments = await assessmentRes.json();
        setAssessmentData(assessments);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const moodToScore = (m) => ({'😢':1,'😟':2,'😐':3,'🙂':4,'😃':5,'😠':1,'😰':2,'😲':3}[m]||3);

  // Prepare mood trend data
  const moodTrendData = moodData.slice(-30).map((m, i) => ({
    date: new Date(m.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: moodToScore(m.mood),
    mood: m.mood,
    timestamp: m.timestamp
  }));

  // Mood distribution data
  const moodDistribution = moodData.reduce((acc, m) => {
    const mood = m.mood;
    acc[mood] = (acc[mood] || 0) + 1;
    return acc;
  }, {});

  const moodDistributionData = Object.entries(moodDistribution).map(([mood, count]) => ({
    mood,
    count,
    percentage: ((count / moodData.length) * 100).toFixed(1)
  }));

  // Sleep vs Mood correlation data
  const sleepMoodData = sleepData.slice(-14).map((s, i) => {
    const moodEntry = moodData.find(m => 
      new Date(m.timestamp).toDateString() === new Date(s.timestamp).toDateString()
    );
    return {
      date: new Date(s.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sleep: s.sleep_hours,
      exercise: s.exercise_mins,
      moodScore: moodEntry ? moodToScore(moodEntry.mood) : null
    };
  }).filter(d => d.moodScore !== null);

  // Weekly averages
  const weeklyMoodAvg = moodData.slice(-7).length > 0 
    ? (moodData.slice(-7).reduce((sum, m) => sum + moodToScore(m.mood), 0) / moodData.slice(-7).length).toFixed(1)
    : 0;

  const weeklySleepAvg = sleepData.slice(-7).length > 0
    ? (sleepData.slice(-7).reduce((sum, s) => sum + s.sleep_hours, 0) / sleepData.slice(-7).length).toFixed(1)
    : 0;

  const weeklyExerciseAvg = sleepData.slice(-7).length > 0
    ? Math.round(sleepData.slice(-7).reduce((sum, s) => sum + s.exercise_mins, 0) / sleepData.slice(-7).length)
    : 0;

  // Assessment trends
  const assessmentTrendData = assessmentData.slice(-10).map((a, i) => ({
    date: new Date(a.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    depression: a.results?.depression?.score || 0,
    anxiety: a.results?.anxiety?.score || 0,
    stress: a.results?.stress?.score || 0
  }));

  // Mental health radar data (latest assessment)
  const latestAssessment = assessmentData.length > 0 ? assessmentData[assessmentData.length - 1] : null;
  const radarData = latestAssessment ? [
    { category: 'Depression', score: ((latestAssessment.results?.depression?.score || 0) / 27) * 100, fullMark: 100 },
    { category: 'Anxiety', score: ((latestAssessment.results?.anxiety?.score || 0) / 21) * 100, fullMark: 100 },
    { category: 'Stress', score: ((latestAssessment.results?.stress?.score || 0) / 40) * 100, fullMark: 100 },
    { category: 'Sleep', score: weeklySleepAvg > 0 ? (weeklySleepAvg / 10) * 100 : 0, fullMark: 100 },
    { category: 'Mood', score: weeklyMoodAvg > 0 ? (weeklyMoodAvg / 5) * 100 : 0, fullMark: 100 },
    { category: 'Activity', score: weeklyExerciseAvg > 0 ? (weeklyExerciseAvg / 60) * 100 : 0, fullMark: 100 }
  ] : [];

  const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444'];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading analytics...</p>
        </div>
      </div>
    );
  }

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
                <span className="text-6xl">📊</span>
                Analytics Dashboard
              </h1>
              <p className="text-white/70 text-lg">Detailed insights into your mental wellness journey</p>
            </div>
            <Link
              to="/dashboard"
              className="bg-white/10 backdrop-blur-md text-white px-6 py-3 rounded-full font-semibold border border-white/20 hover:bg-white/20 transition-all duration-300"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Time Range Selector */}
          <div className="flex gap-3 mb-6">
            {[
              { value: 'week', label: 'Last 7 Days', icon: '📅' },
              { value: 'month', label: 'Last 30 Days', icon: '📆' },
              { value: 'year', label: 'This Year', icon: '🗓️' }
            ].map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => setTimeRange(value)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  timeRange === value
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-xl scale-105'
                    : 'bg-white/10 backdrop-blur-md text-white/80 border border-white/20 hover:bg-white/20'
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>

          {/* Key Metrics Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="text-4xl group-hover:scale-110 transition-transform">😊</div>
                <div className="bg-blue-500/30 p-2 rounded-lg">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{weeklyMoodAvg}/5</div>
              <div className="text-white/70 text-sm">Avg Mood Score</div>
              <div className="text-white/50 text-xs mt-2">Last 7 days</div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="text-4xl group-hover:scale-110 transition-transform">😴</div>
                <div className="bg-purple-500/30 p-2 rounded-lg">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{weeklySleepAvg}h</div>
              <div className="text-white/70 text-sm">Avg Sleep</div>
              <div className="text-white/50 text-xs mt-2">Last 7 days</div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="text-4xl group-hover:scale-110 transition-transform">🏃</div>
                <div className="bg-pink-500/30 p-2 rounded-lg">
                  <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{weeklyExerciseAvg}m</div>
              <div className="text-white/70 text-sm">Avg Exercise</div>
              <div className="text-white/50 text-xs mt-2">Last 7 days</div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="text-4xl group-hover:scale-110 transition-transform">📈</div>
                <div className="bg-green-500/30 p-2 rounded-lg">
                  <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{moodData.length}</div>
              <div className="text-white/70 text-sm">Total Entries</div>
              <div className="text-white/50 text-xs mt-2">All time</div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8">
          {/* Mood Trend Chart */}
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span>📈</span> Mood Trend (30 Days)
            </h2>
            {moodTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={moodTrendData}>
                  <defs>
                    <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <YAxis domain={[1, 5]} stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.9)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '12px',
                      color: 'white'
                    }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} fill="url(#moodGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-white/50">
                <p>No mood data available</p>
              </div>
            )}
          </div>

          {/* Mood Distribution Pie Chart */}
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span>🎯</span> Mood Distribution
            </h2>
            {moodDistributionData.length > 0 ? (
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={moodDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ mood, percentage }) => `${mood} ${percentage}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {moodDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.9)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '12px',
                        color: 'white'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-white/50">
                <p>No mood data available</p>
              </div>
            )}
          </div>

          {/* Sleep vs Mood Correlation */}
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span>💤</span> Sleep vs Mood
            </h2>
            {sleepMoodData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={sleepMoodData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <YAxis yAxisId="left" stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.9)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '12px',
                      color: 'white'
                    }}
                  />
                  <Legend wrapperStyle={{ color: 'white' }} />
                  <Line yAxisId="left" type="monotone" dataKey="sleep" stroke="#8B5CF6" strokeWidth={3} name="Sleep Hours" />
                  <Line yAxisId="right" type="monotone" dataKey="moodScore" stroke="#3B82F6" strokeWidth={3} name="Mood Score" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-white/50">
                <p>No correlation data available</p>
              </div>
            )}
          </div>

          {/* Mental Health Radar */}
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span>🎯</span> Wellness Overview
            </h2>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.2)" />
                  <PolarAngleAxis dataKey="category" stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <PolarRadiusAxis stroke="rgba(255,255,255,0.6)" />
                  <Radar name="Wellness Score" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.9)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '12px',
                      color: 'white'
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-white/50">
                <p>Complete an assessment to see your wellness overview</p>
              </div>
            )}
          </div>

          {/* Assessment Trends */}
          <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 lg:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span>📊</span> Assessment Trends
            </h2>
            {assessmentTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={assessmentTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <YAxis stroke="rgba(255,255,255,0.6)" tick={{ fill: 'rgba(255,255,255,0.6)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.9)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '12px',
                      color: 'white'
                    }}
                  />
                  <Legend wrapperStyle={{ color: 'white' }} />
                  <Bar dataKey="depression" fill="#EF4444" name="Depression" />
                  <Bar dataKey="anxiety" fill="#F59E0B" name="Anxiety" />
                  <Bar dataKey="stress" fill="#8B5CF6" name="Stress" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-white/50">
                <p>No assessment data available - Take an assessment to track your progress</p>
              </div>
            )}
          </div>
        </div>

        {/* Insights Section */}
        <div className="max-w-7xl mx-auto mt-8">
          <div className="bg-gradient-to-r from-blue-600/30 to-purple-600/30 backdrop-blur-xl p-8 rounded-3xl border border-white/20">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
              <span>💡</span> AI Insights & Recommendations
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white/10 p-6 rounded-2xl">
                <div className="text-3xl mb-3">🌙</div>
                <h3 className="text-xl font-semibold text-white mb-2">Sleep Pattern</h3>
                <p className="text-white/70 text-sm">
                  {weeklySleepAvg >= 7 
                    ? "Great sleep! Your 7+ hours average is optimal for mental health."
                    : weeklySleepAvg >= 6
                    ? "Good sleep, but aim for 7-9 hours for better mood regulation."
                    : "Sleep more! Less than 6 hours affects mood and cognition."}
                </p>
              </div>
              <div className="bg-white/10 p-6 rounded-2xl">
                <div className="text-3xl mb-3">📊</div>
                <h3 className="text-xl font-semibold text-white mb-2">Mood Stability</h3>
                <p className="text-white/70 text-sm">
                  {weeklyMoodAvg >= 4
                    ? "Excellent mood stability! Keep up the positive practices."
                    : weeklyMoodAvg >= 3
                    ? "Moderate mood levels. Consider stress-relief activities."
                    : "Low mood detected. Reach out for support and try wellness exercises."}
                </p>
              </div>
              <div className="bg-white/10 p-6 rounded-2xl">
                <div className="text-3xl mb-3">🏃</div>
                <h3 className="text-xl font-semibold text-white mb-2">Activity Level</h3>
                <p className="text-white/70 text-sm">
                  {weeklyExerciseAvg >= 30
                    ? "Great job! 30+ minutes daily exercise boosts mental wellness."
                    : weeklyExerciseAvg >= 15
                    ? "Good start! Try to reach 30 minutes of daily activity."
                    : "Increase activity! Even 15 minutes daily can improve mood."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="max-w-7xl mx-auto mt-8 flex gap-4 justify-center">
          <Link
            to="/mood"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            📝 Log Mood
          </Link>
          <Link
            to="/assessment"
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            📋 Take Assessment
          </Link>
          <Link
            to="/coping"
            className="bg-gradient-to-r from-pink-500 to-pink-600 text-white px-8 py-4 rounded-2xl font-semibold hover:from-pink-600 hover:to-pink-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            🧘 Wellness Exercises
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;



