import React, { useState, useEffect } from 'react';
import { QUIZ_QUESTIONS } from '../data/sibitoData';
import { Award, CheckCircle, XCircle, RotateCcw, Sparkles, BrainCircuit, Plus, BookOpen, UserCheck, Layers, RefreshCw, Clock } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { TeacherQuizUploadModal } from './TeacherQuizUploadModal';
import { useAuth } from '../context/AuthContext';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

interface TeacherQuiz {
  id: string;
  title: string;
  category: string;
  level: string;
  timeLimit: string;
  author: string;
  school: string;
  uploaderUid?: string;
  isApproved?: boolean;
  status?: string;
  questions: Question[];
  createdAt?: string;
}

export const BiologyQuiz: React.FC = () => {
  const { currentUser, memberProfile, openAuthModal } = useAuth();
  
  const [teacherQuizzes, setTeacherQuizzes] = useState<TeacherQuiz[]>([]);
  const [activeQuizId, setActiveQuizId] = useState<string>('default'); // 'default' or teacher quiz doc id
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [showResults, setShowResults] = useState(false);

  const isAdmin = Boolean(memberProfile?.role?.includes('Admin') || memberProfile?.role?.includes('Executive'));
  const isQuizApproved = (q: TeacherQuiz) => q.isApproved === true || q.status === 'Approved & Verified' || (q.isApproved === undefined && q.status !== 'Pending Approval');
  const visibleTeacherQuizzes = teacherQuizzes.filter(q => isQuizApproved(q) || q.uploaderUid === currentUser?.uid || isAdmin);

  // Determine active questions array
  const activeQuiz = teacherQuizzes.find(q => q.id === activeQuizId);
  const questionsList: Question[] = activeQuiz ? activeQuiz.questions : QUIZ_QUESTIONS;
  const currentQuestion = questionsList[currentQuestionIndex] || questionsList[0];
  const userSelectedOption = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;

  // Fetch teacher uploaded quizzes from Firestore
  const fetchTeacherQuizzes = async () => {
    setLoadingQuizzes(true);
    try {
      const q = query(collection(db, 'teacher_quizzes'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list: TeacherQuiz[] = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeacherQuiz[];
      setTeacherQuizzes(list);
    } catch (err) {
      console.warn('Error loading teacher quizzes:', err);
    } finally {
      setLoadingQuizzes(false);
    }
  };

  useEffect(() => {
    fetchTeacherQuizzes();
  }, []);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const calculateScore = () => {
    let score = 0;
    questionsList.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score += 1;
      }
    });
    return score;
  };

  const handleNext = async () => {
    if (currentQuestionIndex < questionsList.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowResults(true);
      // Save score to Firestore
      try {
        const finalScore = calculateScore();
        await addDoc(collection(db, 'quiz_submissions'), {
          userName: memberProfile?.fullName || 'Singida Biology Scholar',
          quizTitle: activeQuiz ? activeQuiz.title : 'NECTA Biology Practice Quiz',
          score: finalScore,
          totalQuestions: questionsList.length,
          category: currentQuestion?.category || 'NECTA Biology',
          createdAt: new Date().toISOString()
        });
      } catch (err) {
        console.error('Failed to save quiz score to Firestore:', err);
      }
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setShowResults(false);
  };

  const handleSwitchQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setShowResults(false);
  };

  return (
    <section id="quiz" className="py-16 sm:py-20 bg-slate-950 text-slate-100 border-b border-slate-800/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Regional Academic Quiz Hub</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
            NECTA Biology Practice &amp; Teacher Assessment
          </h2>
          <p className="text-slate-300 text-sm sm:text-base font-normal">
            Take standardized NECTA questions or custom quizzes created by Singida biology educators.
          </p>

          {/* Teacher Upload CTA */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => {
                if (!memberProfile) {
                  openAuthModal();
                } else {
                  setIsUploadModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Teacher Portal: Create &amp; Upload Quiz Template</span>
            </button>
          </div>
        </div>

        {/* Quiz Selector Tabs */}
        <div className="mt-8 flex items-center justify-between flex-wrap gap-3 bg-slate-900 p-2 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => handleSwitchQuiz('default')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                activeQuizId === 'default'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Standard SIBITO Practice</span>
            </button>

            {visibleTeacherQuizzes.map(tq => {
              const approved = isQuizApproved(tq);
              return (
                <button
                  key={tq.id}
                  onClick={() => handleSwitchQuiz(tq.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    activeQuizId === tq.id
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="max-w-[130px] truncate">{tq.title}</span>
                  {!approved && (
                    <span className="text-[9px] bg-amber-950 text-amber-300 border border-amber-800 px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5" title="Pending Admin Approval">
                      <Clock className="w-2.5 h-2.5 text-amber-400" /> Pending
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={fetchTeacherQuizzes}
            title="Refresh Teacher Quizzes"
            className="p-2 text-slate-400 hover:text-emerald-400 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingQuizzes ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Active Quiz Meta Info */}
        {activeQuiz && (
          <div className="mt-3 bg-emerald-950/80 border border-emerald-800/80 p-3 rounded-xl flex flex-wrap items-center justify-between text-xs text-emerald-300 gap-2">
            <div>
              <strong className="text-white">Quiz Title:</strong> {activeQuiz.title} &bull; <strong className="text-white">Author:</strong> {activeQuiz.author} ({activeQuiz.school})
            </div>
            <span className="font-bold bg-emerald-900 border border-emerald-700 text-emerald-200 px-2 py-0.5 rounded-md">
              {activeQuiz.level} ({activeQuiz.timeLimit})
            </span>
          </div>
        )}

        {/* Pending Approval Alert Banner for Active Quiz */}
        {activeQuiz && !isQuizApproved(activeQuiz) && (
          <div className="mt-2 bg-amber-950/90 border border-amber-700/80 p-2.5 rounded-xl text-xs text-amber-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>This quiz template is currently <strong>Pending Admin Approval</strong>. It is only visible to you (the uploader) and executive admins until approved.</span>
          </div>
        )}

        {/* Quiz Main Container */}
        <div className="mt-6 bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-10 shadow-xl relative text-white">
          
          {currentQuestion && !showResults ? (
            <div className="space-y-6">
              
              {/* Question Progress Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Question {currentQuestionIndex + 1} of {questionsList.length}
                </span>
                <span className="text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2.5 py-0.5 rounded-full">
                  {currentQuestion.category}
                </span>
              </div>

              {/* Question Text */}
              <h3 className="text-lg sm:text-xl font-heading font-bold text-white leading-snug">
                {currentQuestion.question}
              </h3>

              {/* Multiple Choice Options List */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Select your answer:
                </p>

                {currentQuestion.options.map((option, idx) => {
                  const isSelected = userSelectedOption === idx;
                  const isCorrectAnswer = idx === currentQuestion.correctAnswer;
                  const isEvaluated = userSelectedOption !== undefined;
                  const isIncorrectSelection = isSelected && !isCorrectAnswer;

                  let optionStyle = 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white';
                  
                  if (isEvaluated) {
                    if (isCorrectAnswer) {
                      // Correct option is always highlighted in Green
                      optionStyle = 'bg-emerald-600 text-white border-emerald-500 shadow-md ring-2 ring-emerald-400/50 font-semibold';
                    } else if (isIncorrectSelection) {
                      // User selected this choice, but it is INCORRECT -> Mark with RED color
                      optionStyle = 'bg-rose-600 text-white border-rose-500 shadow-md ring-2 ring-rose-400/50 font-semibold animate-shake';
                    } else {
                      // Unselected non-correct options
                      optionStyle = 'bg-slate-950 text-slate-500 border-slate-800 opacity-50';
                    }
                  } else if (isSelected) {
                    optionStyle = 'bg-emerald-600 text-white border-emerald-500 shadow-md ring-2 ring-emerald-400/50';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      disabled={isEvaluated}
                      className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-all cursor-pointer flex items-center justify-between ${optionStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Option Letter Badge & Text */}
                        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                          isCorrectAnswer && isEvaluated
                            ? 'bg-slate-950 text-emerald-300'
                            : isIncorrectSelection
                            ? 'bg-slate-950 text-rose-300'
                            : isSelected
                            ? 'bg-slate-950 text-emerald-300'
                            : 'bg-slate-900 text-slate-300 border border-slate-700'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </span>

                        <span>{option}</span>
                      </div>

                      {isEvaluated && isCorrectAnswer && (
                        <div className="flex items-center gap-1.5 text-xs font-bold bg-slate-950/40 text-emerald-300 px-2.5 py-1 rounded-lg">
                          <CheckCircle className="w-4 h-4 text-emerald-300 shrink-0" />
                          <span>Correct</span>
                        </div>
                      )}

                      {isEvaluated && isIncorrectSelection && (
                        <div className="flex items-center gap-1.5 text-xs font-bold bg-slate-950/40 text-rose-200 px-2.5 py-1 rounded-lg">
                          <XCircle className="w-4 h-4 text-rose-300 shrink-0" />
                          <span>Incorrect</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Radio Evaluation Note / Explanation Callout */}
              {userSelectedOption !== undefined && (
                <div className={`p-4 rounded-xl text-xs sm:text-sm border space-y-1 animate-in fade-in ${
                  userSelectedOption === currentQuestion.correctAnswer
                    ? 'bg-emerald-950 border-emerald-800 text-emerald-200'
                    : 'bg-rose-950 border-rose-800 text-rose-200'
                }`}>
                  <strong className={`block font-bold flex items-center gap-1.5 ${
                    userSelectedOption === currentQuestion.correctAnswer ? 'text-emerald-300' : 'text-rose-300'
                  }`}>
                    {userSelectedOption === currentQuestion.correctAnswer ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>✓ Correct Answer Selected!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>✗ Incorrect Choice! Correct Answer is Option {String.fromCharCode(65 + currentQuestion.correctAnswer)}: ({currentQuestion.options[currentQuestion.correctAnswer]})</span>
                      </>
                    )}
                  </strong>
                  <p className="pt-1">{currentQuestion.explanation}</p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <button
                  onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="text-xs font-semibold text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:text-white cursor-pointer"
                >
                  &larr; Previous Question
                </button>

                <button
                  onClick={handleNext}
                  disabled={userSelectedOption === undefined}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-xl shadow transition-all cursor-pointer"
                >
                  {currentQuestionIndex === questionsList.length - 1 ? 'Evaluate & Finish Quiz' : 'Next Question &rarr;'}
                </button>
              </div>

            </div>
          ) : showResults ? (
            /* Results Screen */
            <div className="text-center space-y-6 py-4">
              <div className="w-20 h-20 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 mx-auto flex items-center justify-center">
                <Award className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-2xl font-heading font-extrabold text-white">
                  Quiz Completion &amp; Evaluation Report
                </h3>
                <p className="text-slate-300 text-sm mt-1">
                  You scored <strong className="text-emerald-400 text-lg">{calculateScore()}</strong> out of <strong className="text-white">{questionsList.length}</strong> ({Math.round((calculateScore() / questionsList.length) * 100)}%)
                </p>
                <p className="text-xs font-bold text-emerald-400 mt-1">
                  Grade: {Math.round((calculateScore() / questionsList.length) * 100) >= 80 ? 'Distinction (Grade A)' : Math.round((calculateScore() / questionsList.length) * 100) >= 65 ? 'Merit (Grade B)' : Math.round((calculateScore() / questionsList.length) * 100) >= 50 ? 'Credit (Grade C)' : 'Pass / Review Needed'}
                </p>
              </div>

              {/* Question Evaluation Breakdown */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-left space-y-4 max-w-xl mx-auto text-xs text-slate-300">
                <h4 className="font-bold text-white text-sm border-b border-slate-800 pb-2 flex items-center justify-between">
                  <span>Detailed Evaluation breakdown:</span>
                  <span className="text-emerald-400 font-bold">{calculateScore()} / {questionsList.length} Correct</span>
                </h4>

                {questionsList.map((q, i) => {
                  const isCorrect = selectedAnswers[q.id] === q.correctAnswer;
                  return (
                    <div key={q.id} className="space-y-1 pb-3 border-b border-slate-800 last:border-0">
                      <p className="font-semibold text-white flex items-start gap-1.5">
                        {isCorrect ? (
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <span>Q{i + 1}: {q.question}</span>
                      </p>
                      <p className="text-slate-400 pl-5">
                        Your Selected Option: <strong className={isCorrect ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                          {selectedAnswers[q.id] !== undefined ? q.options[selectedAnswers[q.id]] : 'None'}
                        </strong>
                      </p>
                      {!isCorrect && (
                        <p className="text-emerald-300 pl-5 font-medium">
                          Correct Option: <strong>{q.options[q.correctAnswer]}</strong>
                        </p>
                      )}
                      <p className="text-slate-500 pl-5 italic text-[11px]">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake This Quiz</span>
                </button>
              </div>
            </div>
          ) : null}

        </div>

        {/* Teacher Quiz Upload Modal */}
        <TeacherQuizUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onQuizUploaded={() => {
            fetchTeacherQuizzes();
          }}
        />

      </div>
    </section>
  );
};
