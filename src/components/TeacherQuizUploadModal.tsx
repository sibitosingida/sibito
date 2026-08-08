import React, { useState } from 'react';
import { X, Plus, Trash2, Download, Upload, Check, FileText, HelpCircle, Sparkles, AlertCircle, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface QuestionItem {
  id: number;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0, 1, 2, or 3
  explanation: string;
  category: string;
}

interface TeacherQuizUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuizUploaded?: () => void;
}

const DEFAULT_SAMPLE_QUIZ = {
  title: 'Form 4 NECTA Biology Practical - Food Tests & Enzymes',
  category: 'Practical & Biochemistry',
  level: 'Form 4',
  timeLimit: '15 Minutes',
  questions: [
    {
      id: 1,
      question: 'Which chemical reagent turns blue-black in the presence of starch during a laboratory food test?',
      options: [
        'Benedict\'s solution',
        'Iodine solution',
        'Copper sulphate and Sodium hydroxide',
        'Ethanol emulsion'
      ],
      correctAnswer: 1,
      explanation: 'Iodine solution reacts with starch amylose helices to form a characteristic blue-black complex.',
      category: 'Food Tests'
    },
    {
      id: 2,
      question: 'What is the optimum temperature for human salivary amylase enzyme activity?',
      options: [
        '10°C - 15°C',
        '37°C - 40°C',
        '60°C - 70°C',
        '90°C - 100°C'
      ],
      correctAnswer: 1,
      explanation: 'Human enzymes work optimally at normal body temperature (~37°C). Higher temperatures denature active sites.',
      category: 'Enzymes'
    }
  ]
};

export const TeacherQuizUploadModal: React.FC<TeacherQuizUploadModalProps> = ({
  isOpen,
  onClose,
  onQuizUploaded
}) => {
  const { memberProfile, currentUser, openAuthModal } = useAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General Biology');
  const [level, setLevel] = useState('Form 4');
  const [timeLimit, setTimeLimit] = useState('15 Minutes');
  const [authorName, setAuthorName] = useState(memberProfile?.fullName || '');
  const [schoolName, setSchoolName] = useState(memberProfile?.school || '');

  const [questions, setQuestions] = useState<QuestionItem[]>([
    {
      id: 1,
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      category: 'Cell Biology'
    }
  ]);

  const [rawJsonText, setRawJsonText] = useState('');
  const [showJsonBatch, setShowJsonBatch] = useState(false);
  const [jsonError, setJsonError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleAddQuestion = () => {
    setQuestions(prev => [
      ...prev,
      {
        id: prev.length + 1,
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        category
      }
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length === 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleQuestionChange = (index: number, field: keyof QuestionItem, value: any) => {
    setQuestions(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleOptionChange = (qIndex: number, optIndex: number, val: string) => {
    setQuestions(prev => {
      const updated = [...prev];
      const opts = [...updated[qIndex].options] as [string, string, string, string];
      opts[optIndex] = val;
      updated[qIndex] = { ...updated[qIndex], options: opts };
      return updated;
    });
  };

  const handleDownloadTemplate = () => {
    const templateData = JSON.stringify(DEFAULT_SAMPLE_QUIZ, null, 2);
    const blob = new Blob([templateData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SIBITO_Biology_Quiz_Template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    setJsonError('');
    try {
      if (!rawJsonText.trim()) {
        setJsonError('Please paste JSON template content first.');
        return;
      }
      const parsed = JSON.parse(rawJsonText);
      if (parsed.title) setTitle(parsed.title);
      if (parsed.category) setCategory(parsed.category);
      if (parsed.level) setLevel(parsed.level);
      if (parsed.timeLimit) setTimeLimit(parsed.timeLimit);
      
      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        const formatted = parsed.questions.map((q: any, idx: number) => ({
          id: idx + 1,
          question: q.question || 'Untitled Question',
          options: [
            q.options?.[0] || 'Option A',
            q.options?.[1] || 'Option B',
            q.options?.[2] || 'Option C',
            q.options?.[3] || 'Option D'
          ],
          correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
          explanation: q.explanation || '',
          category: q.category || parsed.category || 'Biology'
        }));
        setQuestions(formatted);
        setShowJsonBatch(false);
        setRawJsonText('');
      } else {
        setJsonError('Invalid JSON format: "questions" array is required.');
      }
    } catch (err: any) {
      setJsonError('JSON Syntax Error: ' + err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      openAuthModal();
      return;
    }

    if (!title.trim()) {
      alert('Please enter a Quiz Title.');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) {
        alert(`Question #${i + 1} text cannot be empty.`);
        return;
      }
      if (q.options.some(opt => !opt.trim())) {
        alert(`Question #${i + 1} must have all 4 options filled out.`);
        return;
      }
    }

    setIsSubmitting(true);
    setSuccessMsg('');

    try {
      const quizData = {
        title: title.trim(),
        category: category.trim(),
        level,
        timeLimit,
        author: authorName.trim() || memberProfile?.fullName || 'Singida Biology Teacher',
        school: schoolName.trim() || memberProfile?.school || 'Singida Region Secondary School',
        uploaderUid: currentUser.uid,
        isApproved: false,
        status: 'Pending Approval',
        questions,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'teacher_quizzes'), quizData);

      setSuccessMsg('Quiz template submitted successfully! It is pending admin approval before appearing in the public Quiz Hub.');
      setTimeout(() => {
        if (onQuizUploaded) onQuizUploaded();
        onClose();
      }, 1500);

    } catch (err: any) {
      console.error('Failed to upload teacher quiz:', err);
      alert('Upload failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-3xl w-full p-5 sm:p-8 space-y-6 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Teacher Quiz Portal</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-white">
              Create &amp; Upload Biology Quiz Template
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              Design multiple-choice assessments for Singida students with radio button option evaluation.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Helper Actions */}
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Need offline template format? Download JSON or paste ready JSON quiz.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON Template</span>
            </button>
            <button
              type="button"
              onClick={() => setShowJsonBatch(!showJsonBatch)}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{showJsonBatch ? 'Hide JSON Import' : 'Batch JSON Import'}</span>
            </button>
          </div>
        </div>

        {/* JSON Batch Import Modal Drawer */}
        {showJsonBatch && (
          <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-4 space-y-3 text-xs animate-in fade-in">
            <div className="flex items-center justify-between font-bold text-emerald-400">
              <span>Paste Quiz JSON Template Content</span>
              <span className="text-[10px] text-slate-400 font-normal">Includes title, questions, options, correctAnswer index</span>
            </div>
            <textarea
              rows={5}
              value={rawJsonText}
              onChange={(e) => setRawJsonText(e.target.value)}
              placeholder='{"title": "Form 4 NECTA Mock", "category": "Genetics", "questions": [{"question": "...", "options": ["A","B","C","D"], "correctAnswer": 0}]}'
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-slate-200 font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            {jsonError && (
              <p className="text-rose-400 text-xs flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {jsonError}
              </p>
            )}
            <button
              type="button"
              onClick={handleImportJson}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl transition-all"
            >
              Parse &amp; Load into Form Builder
            </button>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-300 p-4 rounded-2xl flex items-center gap-3 text-sm animate-in fade-in">
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Main Form Builder */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Quiz Title <span className="text-emerald-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Form 4 NECTA Mock - Plant Physiology"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Topic / Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Cell Biology & Cytology">Cell Biology &amp; Cytology</option>
                <option value="Practical & Biochemistry">Practical &amp; Food Tests</option>
                <option value="Genetics & Evolution">Genetics &amp; Evolution</option>
                <option value="Plant & Animal Physiology">Plant &amp; Animal Physiology</option>
                <option value="Ecology & Environment">Ecology &amp; Environment</option>
                <option value="NECTA Form 4 Review">NECTA Form 4 Review</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Form Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Form 1">Form 1</option>
                <option value="Form 2">Form 2 (FTNA)</option>
                <option value="Form 3">Form 3</option>
                <option value="Form 4">Form 4 (CSEE)</option>
                <option value="Form 5 & 6">Form 5 &amp; 6 (ACSEE)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Time Limit
              </label>
              <input
                type="text"
                value={timeLimit}
                onChange={(e) => setTimeLimit(e.target.value)}
                placeholder="e.g. 15 Minutes"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Author Teacher Name
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Teacher Name"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                School / Station
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="School Name"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Question Items Section */}
          <div className="space-y-6 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
                <span>Multiple Choice Questions ({questions.length})</span>
              </h3>
              <span className="text-xs text-slate-400">
                Click option badge (A/B/C/D) to select correct answer
              </span>
            </div>

            {questions.map((q, qIndex) => (
              <div
                key={qIndex}
                className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 relative"
              >
                {/* Question Header & Delete */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black bg-emerald-950 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                    Question #{qIndex + 1}
                  </span>

                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(qIndex)}
                      className="text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors"
                      title="Remove Question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Question Text */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Question Statement
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={q.question}
                    onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                    placeholder="Enter the biology question here..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Options List */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-300">
                    Multiple Choice Options (Click badge A/B/C/D to mark as CORRECT option):
                  </label>

                  {q.options.map((optVal, optIdx) => {
                    const optionLetter = String.fromCharCode(65 + optIdx); // A, B, C, D
                    const isSelectedCorrect = q.correctAnswer === optIdx;

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${
                          isSelectedCorrect
                            ? 'bg-emerald-950/60 border-emerald-500 text-emerald-100'
                            : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}
                      >
                        {/* Option Letter Badge Button */}
                        <button
                          type="button"
                          onClick={() => handleQuestionChange(qIndex, 'correctAnswer', optIdx)}
                          title={`Click to set Option ${optionLetter} as correct answer`}
                          className={`text-xs font-extrabold px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
                            isSelectedCorrect
                              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 ring-2 ring-emerald-400/50'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
                          }`}
                        >
                          <span>Option {optionLetter}</span>
                          {isSelectedCorrect && <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />}
                        </button>

                        {/* Option Input */}
                        <input
                          type="text"
                          required
                          value={optVal}
                          onChange={(e) => handleOptionChange(qIndex, optIdx, e.target.value)}
                          placeholder={`Enter option ${optionLetter} text...`}
                          className="flex-grow bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />

                        {isSelectedCorrect && (
                          <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 hidden sm:inline">
                            Correct Answer
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Explanation / Marking Scheme Notes
                  </label>
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) => handleQuestionChange(qIndex, 'explanation', e.target.value)}
                    placeholder="Why is this answer correct? (Shown after student completes answer)"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

              </div>
            ))}

            {/* Add Question Button */}
            <button
              type="button"
              onClick={handleAddQuestion}
              className="w-full border-2 border-dashed border-slate-800 hover:border-emerald-500/60 bg-slate-950/50 hover:bg-emerald-950/20 text-slate-300 hover:text-emerald-300 font-semibold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Add Another Question (+ Question {questions.length + 1})</span>
            </button>
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-300 text-xs sm:text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Uploading Quiz...' : 'Publish Quiz Template'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
