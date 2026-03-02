import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const API_BASE = process.env.REACT_APP_API || 'http://localhost:5000';

const Dashboard = () => {
  const [moodLogs, setMoodLogs] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [stressLogs, setStressLogs] = useState([]); // Kept for legacy support
  const [serverOk, setServerOk] = useState(null);
  const [user, setUser] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);

  // --- Data Loading Logic (Kept mostly same) ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUser({ ...currentUser, ...data, name: data.displayName || currentUser.displayName });
            if (!data.consentAccepted) {
              setShowConsentModal(true);
            }
          } else {
            setUser({ ...currentUser, name: currentUser.displayName });
            setShowConsentModal(true);
          }
        } catch (e) {
          console.error("Error fetching user doc:", e);
          setUser({ ...currentUser, name: currentUser.displayName });
        }
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const ping = async () => {
      try {
        const res = await fetch(`${API_BASE}/health`);
        setServerOk(res.ok);
      } catch (e) { setServerOk(false); }
    };
    ping();
  }, []);

  useEffect(() => {
    if (user && user.uid) {
      const qMood = query(collection(db, 'mood_logs'), where('uid', '==', user.uid), orderBy('timestamp', 'asc'));
      const unsubMood = onSnapshot(qMood, (snap) => {
        const data = snap.docs.map(d => d.data());
        setMoodLogs(data);
        if (data.length > 0) loadRecommendations(data[data.length - 1].mood);
      });

      const qSleep = query(collection(db, 'sleep_logs'), where('uid', '==', user.uid), orderBy('timestamp', 'asc'));
      const unsubSleep = onSnapshot(qSleep, (snap) => setSleepLogs(snap.docs.map(d => d.data())));

      const qAssess = query(collection(db, 'assessments'), where('uid', '==', user.uid), orderBy('timestamp', 'asc'));
      const unsubAssess = onSnapshot(qAssess, (snap) => setAssessments(snap.docs.map(d => d.data())));

      const qStress = query(collection(db, 'stress_logs'), where('uid', '==', user.uid), orderBy('timestamp', 'asc'));
      const unsubStress = onSnapshot(qStress, (snap) => setStressLogs(snap.docs.map(d => d.data())));

      return () => { unsubMood(); unsubSleep(); unsubAssess(); unsubStress(); };
    } else {
      setMoodLogs([]);
      setSleepLogs([]);
      setAssessments([]);
      setStressLogs([]);
    }
  }, [user]);

  const loadRecommendations = async (mood) => {
    setLoadingRecs(true);
    try {
      const res = await fetch(`${API_BASE}/youtube_recommendations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood })
      });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (error) { console.error(error); }
    finally { setLoadingRecs(false); }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('user');
      window.location.href = '/login';
    } catch (error) { console.error("Error logging out:", error); }
  };

  const handleAcceptConsent = async () => {
    if (!user?.uid) {
      setShowConsentModal(false);
      return;
    }
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(
        userRef,
        {
          consentAccepted: true,
          consentAcceptedAt: new Date().toISOString(),
          consentVersion: 'v1',
        },
        { merge: true }
      );
      setUser(prev => prev ? { ...prev, consentAccepted: true, consentAcceptedAt: new Date().toISOString(), consentVersion: 'v1' } : prev);
      setShowConsentModal(false);
    } catch (e) {
      console.error('Error saving consent:', e);
      setShowConsentModal(false);
    }
  };

  // --- Derived Data ---
  const moodToScore = (m) => ({ '😢': 1, '😟': 2, '😐': 3, '🙂': 4, '😃': 5 }[m] || 3);
  const chartData = moodLogs.slice(-7).map((m, i) => ({ idx: i + 1, score: moodToScore(m.mood), day: `Day ${i + 1}` }));
  const todayMood = moodLogs[moodLogs.length - 1]?.mood || '🙂';
  const avgSleep = sleepLogs.length ? (sleepLogs.reduce((a, b) => a + b.sleep_hours, 0) / sleepLogs.length).toFixed(1) : '—';

  const latestDASS21 = assessments.filter(a => a.type === 'DASS-21').sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
  const stressScore = latestDASS21 ? Math.round(latestDASS21.results.stress?.rawScore || 0) : (stressLogs[stressLogs.length - 1]?.stress || 0);
  const anxietyScore = latestDASS21 ? Math.round(latestDASS21.results.anxiety?.rawScore || 0) : (stressLogs[stressLogs.length - 1]?.anxiety || 0);

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 pb-20 md:pb-0">
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] animate-pulse-slow delay-1000"></div>
      </div>

      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4 flex justify-between items-center transition-all duration-300 backdrop-blur-xl bg-[#020617]/70">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xl font-bold shadow-lg shadow-violet-500/30">
            M
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
              MindCare
            </span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-slate-500 hidden sm:block">
              AI-POWERED MENTAL WELLNESS
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${serverOk ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'} backdrop-blur-md`}>
            <div className={`w-2 h-2 rounded-full ${serverOk ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></div>
            <span className="text-xs font-medium hidden sm:block">{serverOk ? 'Online' : 'Offline'}</span>
          </div>

          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <Link to="/profile" className="hidden sm:flex flex-col items-end mr-1 group">
              <p className="text-sm font-medium text-white group-hover:text-violet-200 transition-colors">
                {user?.displayName || 'User'}
              </p>
              <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                View profile ↗
              </p>
            </Link>
            <button
              onClick={handleLogout}
              className="w-9 h-9 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center hover:bg-slate-700 transition-colors"
            >
              <span className="text-sm">🚪</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 space-y-10">

        {/* Hero + Primary Feature Spotlight */}
        <section className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-8 items-stretch animate-fade-in">
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 leading-tight">
                Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'},{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-300">
                  {user?.displayName?.split(' ')[0] || 'Friend'}
                </span>
              </h1>
              <p className="text-slate-400 text-base md:text-lg max-w-xl">
                This is your personal space to track emotions, understand patterns, and get AI‑guided support for your
                mental health.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/camera"
                className="btn-primary flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold shadow-lg shadow-violet-500/40 group"
              >
                <span className="text-xl group-hover:scale-110 transition-transform">📷</span>
                <span>Start Emotion Scan</span>
              </Link>
              <Link
                to="/analytics"
                className="px-5 py-3 rounded-2xl border border-white/10 bg-white/5 text-sm font-semibold text-slate-100 flex items-center gap-2 hover:bg-white/10 hover:border-violet-400/60 transition-all"
              >
                <span className="text-lg">📊</span>
                <span>View Deep Insights</span>
              </Link>
              <Link
                to="/mood"
                className="px-4 py-2.5 rounded-2xl text-xs md:text-sm text-slate-200 flex items-center gap-2 bg-slate-900/70 border border-slate-700/80 hover:border-violet-500/60 transition-all"
              >
                <span className="text-lg">📝</span>
                <span>Log today’s mood</span>
              </Link>
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] md:text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/20 text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live emotion insights
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-500/5 border border-violet-500/30 text-violet-200">
                🧠 AI coping strategies
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-500/5 border border-sky-500/20 text-sky-200">
                📈 Long‑term mood analytics
              </span>
            </div>
          </div>

          {/* Spotlight Card: Key stats + AI Assistant */}
          <div className="glass-card rounded-3xl p-6 md:p-7 flex flex-col justify-between gap-5 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute -top-10 -right-10 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-16 -left-8 w-52 h-52 bg-indigo-500/10 rounded-full blur-3xl" />
            </div>
            <div className="relative flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-slate-400 uppercase mb-1">
                  TODAY AT A GLANCE
                </p>
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  Emotional snapshot
                  <span className="text-lg">{todayMood}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Based on your latest check‑ins, here’s how you’re doing today.
                </p>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-400 flex items-center justify-center text-3xl shadow-lg shadow-violet-500/40">
                💬
              </div>
            </div>

            <div className="relative grid grid-cols-3 gap-3 mt-3">
              <MiniStat label="Avg sleep" value={avgSleep} suffix="h" tone="indigo" />
              <MiniStat
                label="Stress"
                value={stressScore || '—'}
                tone={stressScore > 10 ? 'rose' : 'emerald'}
              />
              <MiniStat label="Check‑ins" value={moodLogs.length || 0} tone="sky" />
            </div>

            <div className="relative mt-2 flex items-center justify-between gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/10 px-4 py-3">
              <div>
                <p className="text-xs text-violet-200">
                  Talk to <span className="font-semibold">MindCare Assistant</span> when things feel heavy.
                </p>
                <p className="text-[11px] text-violet-200/70">
                  Get gentle, AI‑powered reflections in a safe, private space.
                </p>
              </div>
              <button
                onClick={() => setShowChatbot(true)}
                className="shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-white text-violet-700 hover:bg-violet-50 transition-colors"
              >
                Open chat
              </button>
            </div>
          </div>
        </section>

        {/* Key Metrics Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold tracking-[0.25em] uppercase text-slate-400">
              CORE WELLNESS METRICS
            </h2>
            <p className="text-xs text-slate-500 hidden sm:block">
              These numbers update automatically as you log your mood, sleep and assessments.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Today's Mood"
              value={todayMood}
              subtitle="Latest emotional check‑in"
              icon="😊"
              color="violet"
              delay={0}
            />
            <StatCard
              title="Avg Sleep"
              value={avgSleep}
              suffix="h"
              subtitle="Sleep balance over time"
              icon="😴"
              color="indigo"
              delay={100}
            />
            <StatCard
              title="Stress Level"
              value={stressScore || '—'}
              subtitle={stressScore > 10 ? 'Higher than usual — go gently today' : 'Within a stable range'}
              icon="😰"
              color="rose"
              delay={200}
              link="/assessment"
            />
            <StatCard
              title="Total Check-ins"
              value={moodLogs.length}
              subtitle="Every entry helps your insights"
              icon="📊"
              color="emerald"
              delay={300}
            />
          </div>
        </section>

        {/* Charts & Focus Area */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-card rounded-3xl p-6 md:p-8 animate-fade-in delay-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-white">Your emotional timeline</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Track how your mood has shifted over the last week.
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="px-3 py-1 rounded-lg bg-white/5 text-xs text-slate-400 border border-white/5">
                  Last 7 check‑ins
                </span>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <span className="w-3 h-[2px] rounded-full bg-violet-400" /> Higher mood
                </div>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="day" stroke="#64748B" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} dy={10} />
                  <YAxis stroke="#64748B" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} domain={[1, 5]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#A78BFA' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Daily Focus / Recommendations */}
          <div className="glass-card rounded-3xl p-6 md:p-8 animate-fade-in delay-300 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-xl font-bold text-white">Daily focus</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Small, kind actions you can take today.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-[11px] text-violet-200">
                🧘 Mindful routine
              </span>
            </div>

            <div className="bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30 rounded-2xl p-5 mb-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity text-5xl">🧘</div>
              <h4 className="font-bold text-violet-200 mb-1">Mindfulness moment</h4>
              <p className="text-sm text-violet-100/80 mb-3">
                Pause for 5 deep breaths. Feel your feet on the ground. Notice one thing you can see, hear and feel.
              </p>
              <Link to="/coping" className="text-sm font-semibold text-violet-200 hover:text-white transition-colors flex items-center gap-1">
                Start a calming exercise <span>→</span>
              </Link>
            </div>

            <h4 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">
              Recommended for you
            </h4>
            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
              {loadingRecs ? (
                <div className="text-center py-4 text-slate-500 text-sm">Loading suggestions...</div>
              ) : recommendations.length ? (
                recommendations.slice(0, 3).map((rec, i) => (
                  <a
                    key={i}
                    href={rec.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
                  >
                    <p className="text-sm font-medium text-slate-200 line-clamp-1">{rec.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{rec.channel}</p>
                  </a>
                ))
              ) : (
                <div className="text-center py-4 text-slate-500 text-sm">
                  Log your mood today to unlock personalized tips.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">Everything in one calm place</h2>
              <p className="text-xs text-slate-500 mt-1">
                Explore the tools that make MindCare unique and gently support your day.
              </p>
            </div>
          </div>

          {/* Highlight primary features first */}
          <div className="grid md:grid-cols-3 gap-4">
            <FeatureCard title="AI Emotion Camera" icon="📷" desc="Scan your face to detect emotions in real time." to="/camera" color="rose" delay={400} />
            <FeatureCard title="Smart Mood Tracker" icon="😊" desc="Log how you feel and watch patterns emerge." to="/mood" color="blue" delay={450} />
            <FeatureCard title="Deep Analytics" icon="📊" desc="See long‑term trends across mood, sleep & stress." to="/analytics" color="amber" delay={500} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FeatureCard title="Sleep Log" icon="😴" desc="Understand how rest affects your mood." to="/sleep" color="indigo" delay={520} />
            <FeatureCard title="Coping Exercises" icon="🧘" desc="Guided practices to calm your nervous system." to="/coping" color="violet" delay={540} />
            <FeatureCard title="Goals" icon="🎯" desc="Set gentle goals and track your progress." to="/goals" color="emerald" delay={560} />
            <FeatureCard title="Assessments" icon="📝" desc="Evidence‑based tests like DASS‑21." to="/assessment" color="cyan" delay={580} />
          </div>
        </section>

        {/* Consent / medical advice notice */}
        <section className="mt-4">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-[11px] text-amber-100 leading-relaxed">
            MindCare is a wellness and self‑help tool and does not provide medical diagnosis, treatment, or emergency
            support. It is not a substitute for professional mental health care. If you are in crisis or thinking about
            harming yourself or others, please contact your local emergency number or a qualified mental health
            professional immediately.
          </div>
        </section>
      </main>

      {/* Floating Chat Button */}
      <button
        onClick={() => setShowChatbot(!showChatbot)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-violet-600 rounded-full shadow-lg shadow-violet-600/40 text-2xl flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all duration-300 z-50"
      >
        {showChatbot ? '✕' : '💬'}
      </button>

      {/* Modern Chatbot */}
      {showChatbot && (
        <div className="fixed bottom-24 right-6 w-[350px] h-[500px] glass-card rounded-3xl border border-white/10 flex flex-col overflow-hidden animate-scaleIn z-50">
          <div className="bg-violet-600/90 p-4 backdrop-blur-md">
            <h3 className="font-bold text-white">MindCare Assistant</h3>
            <p className="text-xs text-violet-200">Here to listen & support</p>
          </div>
          <div className="flex-1 bg-[#0F172A]/50 p-4">
            <AIChatbotContent API_BASE={API_BASE} />
          </div>
        </div>
      )}

      {/* Consent Modal */}
      {showConsentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="max-w-lg w-full bg-[#020617] border border-white/10 rounded-3xl p-6 md:p-7 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 text-2xl">📝</div>
              <div>
                <h2 className="text-lg md:text-xl font-semibold text-white mb-1">
                  MindCare consent & media permissions
                </h2>
                <p className="text-[11px] text-slate-400">
                  Please read this carefully. By accepting, you give MindCare permission to process certain data to
                  provide emotional insights and wellness features.
                </p>
              </div>
            </div>

            <div className="space-y-2 text-[11px] text-slate-300 max-h-56 overflow-y-auto custom-scrollbar pr-1">
              <p>
                1. I understand that MindCare is a self‑help and educational tool and does not provide medical diagnosis,
                treatment, therapy, or emergency support. It is not a substitute for professional mental health care.
              </p>
              <p>
                2. I consent to MindCare collecting and processing my emotional and wellness data, including mood logs,
                sleep information, assessment responses, and in‑app interactions, for the purpose of generating
                personalized insights and recommendations.
              </p>
              <p>
                3. I consent to MindCare using my device camera, microphone and screen (where features require it) to
                capture images, video, and/or audio for emotion detection and related wellness features. I understand
                that these media streams are used only to power the requested features and are not used for public
                sharing.
              </p>
              <p>
                4. I understand that my data is stored securely in the MindCare system and that I can stop using the
                service at any time. Stopping use does not automatically delete existing data; I may contact the
                developer or service owner if I want my data removed according to applicable policies.
              </p>
              <p>
                5. If I am in crisis, feeling unsafe, or thinking about harming myself or others, I will immediately
                contact local emergency services or a qualified mental health professional. I will not rely on MindCare
                for crisis support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConsentModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/15 text-slate-200 hover:bg-white/5 transition-colors"
              >
                Not now
              </button>
              <button
                onClick={handleAcceptConsent}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/40 transition-colors"
              >
                I have read and agree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav Spacer */}
      <div className="h-16 md:hidden"></div>
    </div>
  );
};

// --- Sub-Components: Stats + Feature Cards ---

function MiniStat({ label, value, suffix, tone }) {
  const toneMap = {
    indigo: {
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/30',
      text: 'text-indigo-200',
    },
    emerald: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-200',
    },
    rose: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/30',
      text: 'text-rose-200',
    },
    sky: {
      bg: 'bg-sky-500/10',
      border: 'border-sky-500/30',
      text: 'text-sky-200',
    },
  }[tone] || {
    bg: 'bg-slate-800/60',
    border: 'border-slate-600/60',
    text: 'text-slate-100',
  };

  return (
    <div className={`rounded-2xl px-3.5 py-3 border ${toneMap.bg} ${toneMap.border} backdrop-blur-sm`}>
      <p className="text-[11px] uppercase tracking-[0.16em] text-slate-400 mb-1">{label}</p>
      <p className={`text-lg font-semibold ${toneMap.text}`}>
        {value}<span className="text-xs text-slate-400 ml-1">{suffix}</span>
      </p>
    </div>
  );
}

const StatCard = ({ title, value, subtitle, suffix, icon, color, delay, link }) => {
  const Card = link ? Link : 'div';
  return (
    <Card
      to={link}
      className={`glass-card p-6 rounded-3xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 animate-fade-in cursor-${link ? 'pointer' : 'default'}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-6xl text-${color}-500 grayscale group-hover:grayscale-0`}>
        {icon}
      </div>
      <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-white mb-1">
        {value}<span className="text-lg text-slate-500 ml-1">{suffix}</span>
      </h3>
      <p className={`text-xs font-medium text-${color}-400 flex items-center gap-1`}>
        {subtitle}
      </p>
    </Card>
  );
};

const FeatureCard = ({ title, icon, desc, to, color, delay }) => (
  <Link
    to={to}
    className="glass-card p-5 rounded-2xl flex flex-col items-center text-center gap-3 hover:bg-white/10 hover:border-white/20 transition-all duration-300 group animate-fade-in"
    style={{ animationDelay: `${delay}ms` }}
  >
    <span className="text-4xl group-hover:scale-110 transition-transform duration-300 filter drop-shadow-lg">{icon}</span>
    <div>
      <h4 className="font-semibold text-slate-200 group-hover:text-white transition-colors">{title}</h4>
      <p className="text-xs text-slate-500 group-hover:text-slate-400 transition-colors">{desc}</p>
    </div>
  </Link>
);

const AIChatbotContent = ({ API_BASE }) => {
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hi! How are you feeling today?' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = React.useRef(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response || "I'm listening..." }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Connection error. Try again later." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-3 pb-2 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-violet-600 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-slate-500 animate-pulse">Thinking...</div>}
        <div ref={endRef} />
      </div>
      <div className="pt-3 border-t border-white/10 flex gap-2">
        <input
          className="flex-1 bg-slate-800 border-none rounded-xl px-3 py-2 text-sm text-white focus:ring-1 focus:ring-violet-500"
          placeholder="Type a message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
        />
        <button onClick={send} className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center text-white hover:bg-violet-500">
          ➤
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
