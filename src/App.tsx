import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  Timestamp,
  User
} from './lib/firebase';
import { TOPICS } from './constants';
import { gradeResponse, GradingResult } from './services/aiService';
import { cn } from './lib/utils';
import { 
  LogOut, 
  Trash2, 
  Download, 
  ChevronRight, 
  ChevronLeft, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck,
  User as UserIcon,
  BookOpen,
  FileText
} from 'lucide-react';
import Papa from 'papaparse';

type Screen = 'welcome' | 'personal-info' | 'assessment' | 'thank-you' | 'admin-login' | 'admin-dashboard';

interface Submission {
  id: string;
  participantId: string;
  timestamp: any;
  personalInfo: {
    age: string;
    gender: string;
    ethnicity: string;
  };
  responses: {
    topicId: string;
    version: 'human' | 'ai';
    answers: string[];
    grading: GradingResult;
  }[];
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Participant State
  const [participantId] = useState(() => Math.random().toString(36).substring(2, 11));
  const [personalInfo, setPersonalInfo] = useState({ age: '', gender: '', ethnicity: '' });
  const [currentRound, setCurrentRound] = useState(0);
  const [answers, setAnswers] = useState<string[]>(['', '', '', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allResponses, setAllResponses] = useState<any[]>([]);
  const [round1GradingPromise, setRound1GradingPromise] = useState<Promise<GradingResult> | null>(null);

  // Randomization Logic
  const roundConfig = useMemo(() => {
    const isFirstTopicAI = Math.random() > 0.5;
    return [
      { topic: TOPICS[0], version: isFirstTopicAI ? 'ai' : 'human' as const },
      { topic: TOPICS[1], version: isFirstTopicAI ? 'human' : 'ai' as const }
    ];
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u?.email === 'xyujin674@gmail.com') {
        setScreen('admin-dashboard');
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user?.email === 'xyujin674@gmail.com') {
      const q = query(collection(db, 'submissions'), orderBy('timestamp', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Submission));
        setSubmissions(docs);
      });
      return unsubscribe;
    }
  }, [user]);

  const handleAdminLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setScreen('welcome');
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'submissions', deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Delete failed", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStart = () => setScreen('personal-info');

  const handlePersonalInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScreen('assessment');
  };

  const handleNextRound = async () => {
    const currentConfig = roundConfig[currentRound];
    
    if (currentRound === 0) {
      // Background grading for Round 1
      const promise = gradeResponse(
        currentConfig.topic.title,
        currentConfig.topic.questions,
        answers,
        currentConfig.topic.rubric
      );
      setRound1GradingPromise(promise);
      
      const response = {
        topicId: currentConfig.topic.id,
        version: currentConfig.version,
        answers: [...answers],
        // Grading will be added later
      };
      
      setAllResponses([response]);
      setCurrentRound(1);
      setAnswers(['', '', '', '']);
    } else {
      // Final Round: Must wait for both gradings
      setIsSubmitting(true);
      
      try {
        // Start Round 2 grading
        const r2GradingPromise = gradeResponse(
          currentConfig.topic.title,
          currentConfig.topic.questions,
          answers,
          currentConfig.topic.rubric
        );

        // Wait for both
        const [r1Grading, r2Grading] = await Promise.all([
          round1GradingPromise!,
          r2GradingPromise
        ]);

        const r2Response = {
          topicId: currentConfig.topic.id,
          version: currentConfig.version,
          answers: [...answers],
          grading: r2Grading
        };

        const finalResponses = [
          { ...allResponses[0], grading: r1Grading },
          r2Response
        ];

        await addDoc(collection(db, 'submissions'), {
          participantId,
          timestamp: Timestamp.now(),
          personalInfo,
          responses: finalResponses
        });

        setScreen('thank-you');
      } catch (error) {
        console.error("Submission failed", error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const exportCSV = () => {
    const data = submissions.flatMap(s => 
      s.responses.map(r => ({
        participantId: s.participantId,
        timestamp: s.timestamp?.toDate?.()?.toLocaleString() || 'N/A',
        age: s.personalInfo.age,
        gender: s.personalInfo.gender,
        ethnicity: s.personalInfo.ethnicity,
        topic: r.topicId,
        version: r.version,
        q1_answer: r.answers[0],
        q1_score: r.grading.scores[0],
        q1_reasoning: r.grading.reasonings[0],
        q2_answer: r.answers[1],
        q2_score: r.grading.scores[1],
        q2_reasoning: r.grading.reasonings[1],
        q3_answer: r.answers[2],
        q3_score: r.grading.scores[2],
        q3_reasoning: r.grading.reasonings[2],
        q4_answer: r.answers[3],
        q4_score: r.grading.scores[3],
        q4_reasoning: r.grading.reasonings[3],
        total_score: r.grading.totalScore
      }))
    );

    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `assessment_results_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-stone-200">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-stone-200 z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-stone-800" />
          <span className="font-semibold tracking-tight">Critical Thinking Assessment</span>
        </div>
        {user?.email === 'xyujin674@gmail.com' ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-500 hidden sm:inline">{user.email}</span>
            <button 
              onClick={handleLogout}
              className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-600"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setScreen('admin-login')}
            className="text-xs font-medium uppercase tracking-widest text-stone-400 hover:text-stone-600 transition-colors"
          >
            Admin Access
          </button>
        )}
      </header>

      <main className="pt-24 pb-12 px-6 max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {screen === 'welcome' && (
            <motion.div 
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <h1 className="text-4xl font-light tracking-tight text-stone-900">Welcome to the Study</h1>
                <p className="text-lg text-stone-600 leading-relaxed">
                  Thank you for taking part in this study. Before you begin, please read the following instructions carefully.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="p-6 bg-white rounded-2xl border border-stone-200 space-y-3">
                  <BookOpen className="w-6 h-6 text-stone-400" />
                  <h3 className="font-medium">About this assessment</h3>
                  <p className="text-sm text-stone-500">
                    You will be asked to read a short text and answer 4 questions about it. There are no right or wrong answers — we are interested in how you think, not what you know.
                  </p>
                </div>
                <div className="p-6 bg-white rounded-2xl border border-stone-200 space-y-3">
                  <AlertCircle className="w-6 h-6 text-stone-400" />
                  <h3 className="font-medium">Important Note</h3>
                  <p className="text-sm text-stone-500">
                    Do not automatically trust everything you read. Your job is to read critically and think carefully about what the text is claiming.
                  </p>
                </div>
              </div>

              <div className="p-8 bg-stone-900 text-stone-100 rounded-3xl space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-medium">Ready to begin?</h2>
                  <p className="text-stone-400 text-sm">By continuing, you indicate that you have read and understood the instructions.</p>
                </div>
                <button 
                  onClick={handleStart}
                  className="w-full py-4 bg-white text-stone-900 rounded-xl font-semibold hover:bg-stone-100 transition-all flex items-center justify-center gap-2 group"
                >
                  Start Assessment
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {screen === 'personal-info' && (
            <motion.div 
              key="personal-info"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-md mx-auto space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-light">Participant Information</h2>
                <p className="text-stone-500 text-sm">This information is collected purely for research purposes and is completely anonymous.</p>
              </div>

              <form onSubmit={handlePersonalInfoSubmit} className="space-y-6 bg-white p-8 rounded-3xl border border-stone-200">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">Age</label>
                  <input 
                    required
                    type="number"
                    value={personalInfo.age}
                    onChange={e => setPersonalInfo({...personalInfo, age: e.target.value})}
                    className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                    placeholder="Enter your age"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">Gender</label>
                  <select 
                    required
                    value={personalInfo.gender}
                    onChange={e => setPersonalInfo({...personalInfo, gender: e.target.value})}
                    className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all appearance-none"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non-binary">Non-binary</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">Ethnicity</label>
                  <input 
                    required
                    type="text"
                    value={personalInfo.ethnicity}
                    onChange={e => setPersonalInfo({...personalInfo, ethnicity: e.target.value})}
                    className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                    placeholder="Enter your ethnicity"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-stone-900 text-white rounded-xl font-semibold hover:bg-stone-800 transition-all"
                >
                  Continue
                </button>
              </form>
            </motion.div>
          )}

          {screen === 'assessment' && (
            <motion.div 
              key={`round-${currentRound}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-stone-400">Round {currentRound + 1} of 2</span>
                  <h2 className="text-2xl font-medium">{roundConfig[currentRound].topic.title}</h2>
                </div>
                <div className="h-2 w-32 bg-stone-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-stone-900 transition-all duration-500" 
                    style={{ width: `${((currentRound + 1) / 2) * 100}%` }}
                  />
                </div>
              </div>

              <div className="p-8 bg-white rounded-3xl border border-stone-200 shadow-sm leading-relaxed text-stone-700">
                {roundConfig[currentRound].version === 'human' 
                  ? roundConfig[currentRound].topic.human 
                  : roundConfig[currentRound].topic.ai}
              </div>

              <div className="space-y-8">
                {roundConfig[currentRound].topic.questions.map((q, i) => (
                  <div key={i} className="space-y-4">
                    <label className="block text-lg font-medium text-stone-900">
                      {i + 1}. {q}
                    </label>
                    <textarea 
                      required
                      value={answers[i]}
                      onChange={e => {
                        const newAnswers = [...answers];
                        newAnswers[i] = e.target.value;
                        setAnswers(newAnswers);
                      }}
                      className="w-full p-6 bg-white border border-stone-200 rounded-2xl focus:ring-2 focus:ring-stone-900 outline-none transition-all min-h-[120px] resize-none"
                      placeholder="Type your response here..."
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-8">
                <button 
                  disabled={isSubmitting || answers.some(a => !a.trim())}
                  onClick={handleNextRound}
                  className={cn(
                    "px-8 py-4 rounded-xl font-semibold transition-all flex items-center gap-2",
                    isSubmitting || answers.some(a => !a.trim())
                      ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing Responses...
                    </>
                  ) : (
                    <>
                      {currentRound < 1 ? 'Next Topic' : 'Submit Assessment'}
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {screen === 'thank-you' && (
            <motion.div 
              key="thank-you"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 py-12"
            >
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-stone-900 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-light">Thank You!</h2>
                <p className="text-stone-600 text-lg max-w-md mx-auto">
                  Your responses have been successfully submitted. We appreciate your participation in this study.
                </p>
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="px-8 py-4 border border-stone-200 rounded-xl hover:bg-stone-100 transition-colors"
              >
                Return to Home
              </button>
            </motion.div>
          )}

          {screen === 'admin-login' && (
            <motion.div 
              key="admin-login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto space-y-8 py-12"
            >
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-8 h-8 text-stone-900" />
                </div>
                <h2 className="text-3xl font-light">Admin Portal</h2>
                <p className="text-stone-500">Please sign in with your authorized Google account.</p>
              </div>

              <button 
                onClick={handleAdminLogin}
                className="w-full py-4 bg-white border border-stone-200 rounded-xl font-semibold flex items-center justify-center gap-3 hover:bg-stone-50 transition-all shadow-sm"
              >
                <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" referrerPolicy="no-referrer" />
                Sign in with Google
              </button>

              <button 
                onClick={() => setScreen('welcome')}
                className="w-full text-stone-400 text-sm hover:text-stone-600 transition-colors"
              >
                Back to Assessment
              </button>
            </motion.div>
          )}

          {screen === 'admin-dashboard' && (
            <motion.div 
              key="admin-dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Delete Confirmation Modal */}
              <AnimatePresence>
                {deleteConfirmId && (
                  <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-sm">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl space-y-6"
                    >
                      <div className="space-y-2 text-center">
                        <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <Trash2 className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-semibold text-stone-900">Delete Result?</h3>
                        <p className="text-stone-500 text-sm">This action cannot be undone. The result will be removed from the dashboard and all future CSV exports.</p>
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => setDeleteConfirmId(null)}
                          className="flex-1 py-3 bg-stone-100 text-stone-600 rounded-xl font-medium hover:bg-stone-200 transition-colors"
                        >
                          Cancel
                        </button>
                        <button 
                          disabled={isDeleting}
                          onClick={handleDelete}
                          className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                        >
                          {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-3xl font-light">Results Dashboard</h2>
                  <p className="text-stone-500 text-sm">{submissions.length} total submissions</p>
                </div>
                <button 
                  onClick={exportCSV}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-stone-900 text-white rounded-xl hover:bg-stone-800 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
              </div>

              <div className="space-y-6">
                {submissions.map((sub) => (
                  <div key={sub.id} className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
                    <div className="p-6 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <UserIcon className="w-4 h-4 text-stone-400" />
                          <span className="font-mono text-sm font-medium">{sub.participantId}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-stone-400 uppercase tracking-widest font-bold">
                          <span>Age: {sub.personalInfo.age}</span>
                          <span>•</span>
                          <span>{sub.personalInfo.gender}</span>
                          <span>•</span>
                          <span>{sub.personalInfo.ethnicity}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => setDeleteConfirmId(sub.id)}
                        className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="divide-y divide-stone-100">
                      {sub.responses.map((res, idx) => (
                        <div key={idx} className="p-8 space-y-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <FileText className="w-5 h-5 text-stone-400" />
                              <h4 className="font-medium text-lg">{TOPICS.find(t => t.id === res.topicId)?.title}</h4>
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                                res.version === 'ai' ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                              )}>
                                {res.version} version
                              </span>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-light">{res.grading.totalScore}<span className="text-stone-300 text-sm">/12</span></div>
                              <div className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Total Score</div>
                            </div>
                          </div>

                          <div className="grid gap-6 md:grid-cols-2">
                            {res.answers.map((ans, qIdx) => (
                              <div key={qIdx} className="space-y-3 p-4 bg-stone-50 rounded-2xl border border-stone-100">
                                <div className="flex items-start justify-between gap-4">
                                  <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Question {qIdx + 1}</p>
                                  <span className="px-2 py-1 bg-white border border-stone-200 rounded-lg text-xs font-bold">
                                    Score: {res.grading.scores[qIdx]}/3
                                  </span>
                                </div>
                                <p className="text-sm text-stone-800 italic">"{ans}"</p>
                                <div className="pt-2 border-t border-stone-200">
                                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">AI Reasoning</p>
                                  <p className="text-xs text-stone-500 leading-relaxed">{res.grading.reasonings[qIdx]}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {submissions.length === 0 && (
                  <div className="text-center py-24 bg-white rounded-3xl border border-stone-200 border-dashed">
                    <p className="text-stone-400">No submissions yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
