import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { APPLIED_QUIZ } from '../data/worksheetData';

const STORAGE_KEY = 'earth-understanding-quiz-v1';

export function AppliedQuiz() {
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage quota issues
    }
  }, [answers]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = APPLIED_QUIZ.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleReset = () => setAnswers({});

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-medium text-[#525B63]">
            اختبر فهمك التطبيقي · مواقف واقعية لا أسئلة حفظ نصية
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171A1D]">
            هل تستطيع تفسير الظاهرة دون مراجعة الكتاب؟
          </h2>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="font-mono tabular-nums text-[#525B63]" data-testid="quiz-progress">
            أُجيب: {answeredCount}/{APPLIED_QUIZ.length} · صحيح: {correctCount}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525B63] hover:text-[#171A1D] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              إعادة الاختبار
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {APPLIED_QUIZ.map((q, index) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <article
              key={q.id}
              className="bg-white border border-[#DDE1D9] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="text-xs text-[#525B63]">
                  <span className="font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{q.topic}</span>
                </div>
                <p className="text-sm font-semibold text-[#171A1D] leading-relaxed">{q.scenario}</p>

                <div className="space-y-2 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const selected = picked === optIdx;
                    const rightOption = optIdx === q.correctIndex;
                    let cls =
                      'border-[#DDE1D9] bg-[#FAFBF9] text-[#171A1D] hover:border-[#0E6B7B]';

                    if (isAnswered) {
                      if (rightOption) {
                        cls = 'border-[#0E6B7B] bg-[#E8F3F5] text-[#0B4A55] font-semibold';
                      } else if (selected && !rightOption) {
                        cls = 'border-[#C8431F] bg-[#FBECE8] text-[#962D12]';
                      } else {
                        cls = 'border-[#E5E8E2] bg-white text-[#6D767E]';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`w-full text-right px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isAnswered && (
                <div
                  className={`pt-3 border-t border-[#EFF1EC] flex items-start gap-2 text-xs leading-relaxed ${
                    isCorrect ? 'text-[#0B4A55]' : 'text-[#962D12]'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <p>
                    <strong>{isCorrect ? 'فهم دقيق! ' : 'راجع السبب المعنوي: '}</strong>
                    {q.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
