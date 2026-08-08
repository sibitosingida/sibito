import React, { useState, useEffect } from 'react';
import {
  DISTRICT_RANKINGS,
  SCHOOL_RANKINGS,
  TEACHER_RANKINGS,
  DistrictRanking,
  SchoolRanking,
  TeacherRanking
} from '../data/sibitoData';
import {
  Trophy,
  Award,
  Building2,
  Users,
  Search,
  TrendingUp,
  Sparkles,
  Flame,
  CheckCircle2,
  Star,
  BookOpen,
  Database,
  ArrowUpRight
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

interface QuizSubmissionDoc {
  id: string;
  userName?: string;
  score?: number;
  totalQuestions?: number;
  category?: string;
  createdAt?: any;
}

export const RankingSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'district' | 'school' | 'teacher' | 'quiz'>('district');
  const [searchQuery, setSearchQuery] = useState('');
  const [quizScores, setQuizScores] = useState<QuizSubmissionDoc[]>([]);
  const [loadingQuiz, setLoadingQuiz] = useState(true);

  // Fetch real-time quiz rankings from Firestore
  useEffect(() => {
    const qQuiz = query(collection(db, 'quiz_submissions'), orderBy('score', 'desc'), limit(20));
    const unsub = onSnapshot(
      qQuiz,
      (snapshot) => {
        const docs: QuizSubmissionDoc[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setQuizScores(docs);
        setLoadingQuiz(false);
      },
      (err) => {
        console.warn('Quiz rankings fetch error:', err);
        setLoadingQuiz(false);
      }
    );

    return () => unsub();
  }, []);

  const filteredDistricts = DISTRICT_RANKINGS.filter((d) =>
    d.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.topSchool.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSchools = SCHOOL_RANKINGS.filter((s) =>
    s.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.headTeacher.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTeachers = TEACHER_RANKINGS.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.school.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredQuizScores = quizScores.filter((q) =>
    (q.userName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section id="rankings" className="py-20 bg-slate-950 text-white relative overflow-hidden border-b border-slate-800/80">
      {/* Background glow accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span>Singida Regional Leaderboards</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-extrabold text-white tracking-tight">
            SIBITO Biology Rankings &amp; Academic Performance
          </h2>
          
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Honoring top performing districts, secondary schools, innovative biology teachers, and student quiz champions across all 7 districts of Singida Region.
          </p>
        </div>

        {/* Quick Regional Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1">
            <div className="text-emerald-400 text-2xl sm:text-3xl font-extrabold font-heading">88.2%</div>
            <p className="text-xs text-slate-400 font-medium">Regional CSEE Pass Rate</p>
          </div>
          
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1">
            <div className="text-emerald-400 text-2xl sm:text-3xl font-extrabold font-heading">196</div>
            <p className="text-xs text-slate-400 font-medium">Total Member Schools</p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1">
            <div className="text-emerald-400 text-2xl sm:text-3xl font-extrabold font-heading">7 Districts</div>
            <p className="text-xs text-slate-400 font-medium">Full Regional Coverage</p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-5 text-center space-y-1">
            <div className="text-emerald-400 text-2xl sm:text-3xl font-extrabold font-heading">2,400+</div>
            <p className="text-xs text-slate-400 font-medium">Students Assessed Annually</p>
          </div>
        </div>

        {/* Tab Selection & Search Control Bar */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-slate-950/90 p-2.5 rounded-2xl border border-slate-800 shadow-xl">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              onClick={() => setActiveTab('district')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'district'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>District Rankings</span>
            </button>

            <button
              onClick={() => setActiveTab('school')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'school'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Top Member Schools</span>
            </button>

            <button
              onClick={() => setActiveTab('teacher')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'teacher'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Teacher Innovators</span>
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'quiz'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Live Quiz Leaderboard</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search district, school or teacher..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Tab 1: District Rankings */}
        {activeTab === 'district' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <th className="py-4 px-6 text-center">Rank</th>
                    <th className="py-4 px-6">District Name</th>
                    <th className="py-4 px-6">CSEE Pass Rate</th>
                    <th className="py-4 px-6">Practical Average</th>
                    <th className="py-4 px-6">Top School</th>
                    <th className="py-4 px-6 text-center">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {filteredDistricts.map((d) => (
                    <tr key={d.rank} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-4 px-6 text-center font-bold">
                        {d.rank === 1 ? (
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-extrabold text-xs">
                            1st
                          </span>
                        ) : d.rank === 2 ? (
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-300/20 text-slate-200 border border-slate-400/40 font-extrabold text-xs">
                            2nd
                          </span>
                        ) : d.rank === 3 ? (
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-700/20 text-amber-500 border border-amber-700/40 font-extrabold text-xs">
                            3rd
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono text-xs">#{d.rank}</span>
                        )}
                      </td>

                      <td className="py-4 px-6 font-bold text-white">
                        <div className="flex items-center gap-2">
                          <span>{d.district}</span>
                          <span className="text-[11px] font-normal text-slate-400 bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800">
                            {d.memberSchoolsCount} schools
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-extrabold text-emerald-400">{d.passRate}%</span>
                          </div>
                          <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                              style={{ width: `${d.passRate}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-slate-300 font-medium">
                        {d.practicalScoreAvg}%
                      </td>

                      <td className="py-4 px-6 text-xs font-semibold text-emerald-300">
                        {d.topSchool}
                      </td>

                      <td className="py-4 px-6 text-center">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2.5 py-1 rounded-full">
                          <TrendingUp className="w-3 h-3" />
                          {d.change}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Top Member Schools */}
        {activeTab === 'school' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            {filteredSchools.map((s) => (
              <div
                key={s.rank}
                className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-6 space-y-4 transition-all duration-300 relative group shadow-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                      s.rank === 1 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                      s.rank === 2 ? 'bg-slate-300/20 text-slate-200 border border-slate-400/40' :
                      s.rank === 3 ? 'bg-amber-700/20 text-amber-500 border border-amber-700/40' :
                      'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}>
                      #{s.rank}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                        {s.schoolName}
                      </h3>
                      <p className="text-xs text-slate-400">{s.district} District</p>
                    </div>
                  </div>
                </div>

                <div className="inline-block bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 text-[11px] font-bold px-3 py-1 rounded-lg">
                  {s.badge}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-xs">
                  <div>
                    <span className="text-slate-500 block">Biology Pass Rate</span>
                    <span className="text-sm font-extrabold text-emerald-400">{s.passRate}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Head Teacher</span>
                    <span className="text-xs font-semibold text-slate-200">{s.headTeacher}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Teacher Innovators */}
        {activeTab === 'teacher' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
            {filteredTeachers.map((t) => (
              <div
                key={t.rank}
                className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-6 space-y-4 transition-all duration-300 relative shadow-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="inline-block bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                      {t.award}
                    </span>
                    <h3 className="text-lg font-bold text-white font-heading">{t.name}</h3>
                    <p className="text-xs text-slate-400">{t.school} &bull; {t.district}</p>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
                  <p className="text-[11px] text-emerald-400 font-semibold uppercase tracking-wider">Key Practical Innovation</p>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">"{t.innovations}"</p>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    {t.resourcesContributed} Practical Resources Uploaded
                  </span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    Verified Innovator <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Live Quiz Leaderboard (Firestore) */}
        {activeTab === 'quiz' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400 animate-pulse" />
                <div>
                  <h4 className="text-sm font-bold text-white">Live Firestore Quiz Rankings</h4>
                  <p className="text-xs text-slate-400">Scores are updated automatically when students complete the Biology Quiz.</p>
                </div>
              </div>

              <a
                href="#quiz"
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-600/30"
              >
                <span>Take Biology Quiz Now</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {loadingQuiz ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Loading live quiz rankings from Firestore...
              </div>
            ) : filteredQuizScores.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-slate-800/80 p-6 space-y-2">
                <Trophy className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No quiz submissions recorded yet</p>
                <p className="text-xs text-slate-500">
                  Be the first student or teacher to take the SIBITO Biology Quiz on the homepage!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredQuizScores.map((q, idx) => (
                  <div
                    key={q.id}
                    className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 space-y-3 transition-all relative"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                          idx === 0 ? 'bg-amber-500 text-slate-950 font-extrabold' :
                          idx === 1 ? 'bg-slate-300 text-slate-950 font-extrabold' :
                          idx === 2 ? 'bg-amber-700 text-white font-extrabold' :
                          'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}>
                          {idx + 1}
                        </span>
                        <h4 className="font-bold text-white text-sm">{q.userName || 'Scholar'}</h4>
                      </div>

                      <span className="text-xs font-extrabold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-1 rounded-lg font-mono">
                        {q.score} / {q.totalQuestions || 5}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/60">
                      <span>{q.category || 'Biology Practice'}</span>
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <Star className="w-3 h-3 fill-emerald-400 text-emerald-400" /> Score Verified
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
};
