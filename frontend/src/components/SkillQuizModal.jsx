import { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle, Award, RotateCcw } from 'lucide-react';
import api from '../api/axios';

export default function SkillQuizModal({ skill, onClose, onCompleted }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const loadQuiz = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setAnswers({});
    try {
      const res = await api.get(`/skills/quiz/${encodeURIComponent(skill)}`);
      setQuestions(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load quiz.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (skill) {
      loadQuiz();
    }
  }, [skill]);

  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;
  const progressPct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answeredCount < totalCount) {
      setError('Please answer all questions before submitting.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post(`/skills/quiz/${encodeURIComponent(skill)}/submit`, { answers });
      setResult(res.data);
      if (onCompleted) {
        onCompleted(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 capitalize">
              {skill} Skill Verification Quiz
            </h2>
            <p className="text-xs text-slate-500">Score 60% or higher (3/5) to earn Verified status</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : result ? (
            <div className="text-center py-6">
              <div
                className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
                  result.passed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}
              >
                {result.passed ? <Award className="w-9 h-9" /> : <XCircle className="w-9 h-9" />}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-1">
                {result.passed ? 'Skill Verified!' : 'Not Passed Yet'}
              </h3>
              <p className="text-slate-600 text-sm mb-5">
                You scored <span className="font-bold text-slate-900">{result.score}%</span> ({result.correct} of {result.total} correct)
              </p>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold mb-6 border bg-slate-50 border-slate-200 text-slate-700">
                {result.passed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Pending application match scores have been updated!</span>
                  </>
                ) : (
                  <span>You need at least 60% to pass. Try again!</span>
                )}
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={loadQuiz}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
                  <span>Progress</span>
                  <span>{answeredCount} of {totalCount} answered</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0D9488] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                  <p className="font-semibold text-slate-900 text-sm mb-3">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {[
                      { key: 'A', label: q.optionA },
                      { key: 'B', label: q.optionB },
                      { key: 'C', label: q.optionC },
                      { key: 'D', label: q.optionD }
                    ].map((opt) => {
                      const selected = answers[q.id] === opt.key;
                      return (
                        <label
                          key={opt.key}
                          className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer text-sm transition-colors ${
                            selected
                              ? 'border-[#0D9488] bg-teal-50 text-slate-900 font-medium'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            value={opt.key}
                            checked={selected}
                            onChange={() => setAnswers({ ...answers, [q.id]: opt.key })}
                            className="accent-[#0D9488]"
                          />
                          <span className="font-semibold text-xs text-slate-500">{opt.key}.</span>
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 text-white font-semibold"
                >
                  {submitting ? 'Grading...' : 'Submit Quiz'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
