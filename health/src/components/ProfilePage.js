import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { collection, doc, getDoc, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [moodLogs, setMoodLogs] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);
        const profileData = snap.exists() ? snap.data() : {};

        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: profileData.displayName || currentUser.displayName || 'Friend',
          createdAt: profileData.createdAt,
          ...profileData,
        });

        const qMood = query(collection(db, 'mood_logs'), where('uid', '==', currentUser.uid), orderBy('timestamp', 'desc'));
        const qSleep = query(collection(db, 'sleep_logs'), where('uid', '==', currentUser.uid), orderBy('timestamp', 'desc'));
        const qAssess = query(collection(db, 'assessments'), where('uid', '==', currentUser.uid), orderBy('timestamp', 'desc'));

        const unsubMood = onSnapshot(qMood, (snap) => {
          setMoodLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
        const unsubSleep = onSnapshot(qSleep, (snap) => {
          setSleepLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
        const unsubAssess = onSnapshot(qAssess, (snap) => {
          setAssessments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });

        return () => {
          unsubMood();
          unsubSleep();
          unsubAssess();
        };
      } catch (e) {
        console.error('Error loading profile data', e);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const moodToScore = (m) => ({ '😢': 1, '😟': 2, '😐': 3, '🙂': 4, '😃': 5 }[m] || 3);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] text-slate-100 flex items-center justify-center">
        <div className="glass-card px-6 py-4 rounded-2xl text-sm text-slate-300">Loading your profile…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0F172A] text-slate-100 flex items-center justify-center">
        <div className="glass-card px-8 py-6 rounded-2xl text-center space-y-3">
          <p className="text-slate-200 text-sm">You need to be logged in to view your profile.</p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const totalMood = moodLogs.length;
  const totalSleep = sleepLogs.length;
  const lastMood = moodLogs[0];
  const lastSleep = sleepLogs[0];
  const lastAssessment = assessments[0];

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 pb-20">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px]" />
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-2xl">
              {user.displayName?.[0] || 'U'}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Your MindCare profile</h1>
              <p className="text-xs text-slate-400 mt-1">
                A private overview of your account, mood history and wellness journey.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10"
          >
            ← Back to dashboard
          </Link>
        </div>

        {/* Basic info & summary stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 col-span-2">
            <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-400 uppercase mb-3">
              ACCOUNT DETAILS
            </h2>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-slate-500">Name:</span>{' '}
                <span className="text-slate-100 font-medium">{user.displayName}</span>
              </p>
              <p>
                <span className="text-slate-500">Email:</span>{' '}
                <span className="text-slate-100 font-medium">{user.email}</span>
              </p>
              {user.age && (
                <p>
                  <span className="text-slate-500">Age:</span>{' '}
                  <span className="text-slate-100 font-medium">{user.age}</span>
                </p>
              )}
              {user.gender && (
                <p>
                  <span className="text-slate-500">Gender:</span>{' '}
                  <span className="text-slate-100 font-medium capitalize">{user.gender}</span>
                </p>
              )}
              {user.profession && (
                <p>
                  <span className="text-slate-500">Profession:</span>{' '}
                  <span className="text-slate-100 font-medium">{user.profession}</span>
                </p>
              )}
              {user.createdAt && (
                <p>
                  <span className="text-slate-500">Joined:</span>{' '}
                  <span className="text-slate-100">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </p>
              )}
              <p className="text-[11px] text-slate-500 mt-3">
                Your profile and history are private to you. We use this data only to power insights and
                recommendations inside MindCare.
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-400 uppercase">
              QUICK SUMMARY
            </h2>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-slate-500">Mood entries:</span>{' '}
                <span className="text-slate-100 font-semibold">{totalMood}</span>
              </p>
              <p>
                <span className="text-slate-500">Sleep logs:</span>{' '}
                <span className="text-slate-100 font-semibold">{totalSleep}</span>
              </p>
              <p>
                <span className="text-slate-500">Assessments taken:</span>{' '}
                <span className="text-slate-100 font-semibold">{assessments.length}</span>
              </p>
              <p>
                <span className="text-slate-500">Consent status:</span>{' '}
                {user.consentAccepted ? (
                  <span className="text-emerald-300 font-semibold">
                    Accepted{user.consentAcceptedAt && (
                      <span className="text-slate-400 font-normal">
                        {' '}
                        on {new Date(user.consentAcceptedAt).toLocaleDateString()}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="text-amber-300 font-semibold">Not accepted yet</span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-400 uppercase">
                MOOD HISTORY
              </h2>
              <span className="text-[11px] text-slate-500">Last {Math.min(10, totalMood)} entries</span>
            </div>
            {moodLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No mood history yet. Start tracking from the dashboard.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                {moodLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{log.mood}</span>
                      <div>
                        <p className="text-slate-100 font-medium">
                          {new Date(log.timestamp).toLocaleDateString()}{' '}
                          <span className="text-slate-500 text-[11px]">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </p>
                        {log.note && (
                          <p className="text-[11px] text-slate-400 line-clamp-2">{log.note}</p>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Score: {moodToScore(log.mood)}/5
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-5 space-y-2">
              <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-400 uppercase">
                LAST SLEEP LOG
              </h2>
              {lastSleep ? (
                <div className="text-xs space-y-1">
                  <p className="text-slate-100 font-medium">
                    {lastSleep.sleep_hours} hours on{' '}
                    {new Date(lastSleep.timestamp).toLocaleDateString()}
                  </p>
                  {lastSleep.notes && (
                    <p className="text-slate-400">{lastSleep.notes}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No sleep entries yet.</p>
              )}
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-2">
              <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-400 uppercase">
                LAST ASSESSMENT
              </h2>
              {lastAssessment ? (
                <div className="text-xs space-y-1">
                  <p className="text-slate-100 font-medium">
                    {lastAssessment.type || 'Assessment'} on{' '}
                    {new Date(lastAssessment.timestamp).toLocaleDateString()}
                  </p>
                  {lastAssessment.results && (
                    <p className="text-slate-400">
                      Stress:{' '}
                      <span className="font-semibold">
                        {lastAssessment.results.stress?.rawScore ?? '—'}
                      </span>{' '}
                      | Anxiety:{' '}
                      <span className="font-semibold">
                        {lastAssessment.results.anxiety?.rawScore ?? '—'}
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No assessments recorded yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Data & privacy note */}
        <section className="glass-card rounded-2xl p-5 border border-amber-500/30 bg-amber-500/5">
          <p className="text-[11px] text-amber-100 leading-relaxed">
            MindCare is a self‑help and educational tool and does not replace professional mental health care or
            emergency services. If you are in crisis or thinking about harming yourself or others, please contact
            your local emergency number or a qualified mental health professional immediately. By using MindCare,
            you agree that your data may be processed to provide personalized insights and recommendations.
          </p>
        </section>
      </main>
    </div>
  );
};

export default ProfilePage;

