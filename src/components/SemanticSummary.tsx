import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { SEMANTIC_CONCEPTS, type SemanticConcept } from '../data/conceptsData';

type TopicFilter = 'all' | 'volcano' | 'earthquake' | 'tectonics';

export function SemanticSummary() {
  const [topic, setTopic] = useState<TopicFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string>('volcano');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEMANTIC_CONCEPTS.filter((item) => {
      if (topic !== 'all' && item.topic !== topic) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.etymology.toLowerCase().includes(q) ||
        item.shapeLink.toLowerCase().includes(q) ||
        item.realLifeAnalogy.toLowerCase().includes(q) ||
        item.englishOrigin.toLowerCase().includes(q)
      );
    });
  }, [topic, query]);

  const topicLabel = (t: SemanticConcept['topic']) =>
    t === 'volcano' ? 'البراكين' : t === 'earthquake' ? 'الزلازل' : 'الصفائح التكتونية';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-medium text-[#525B63]">
            الملخص المعنوي الشامل · لماذا سُمّي كل مفهوم بهذا الاسم؟
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171A1D]">
            افهم أصل التسمية وارتباطها بالشكل بدلاً من حفظ السطور
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#525B63] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مصطلح (مثل: كالديرا، بؤرة)..."
              aria-label="ابحث في المصطلحات المعنوية"
              className="w-full sm:w-64 pr-9 pl-3 py-2 text-sm bg-white border border-[#DDE1D9] rounded-lg text-[#171A1D] placeholder:text-[#78828A] focus:outline-none focus:border-[#0E6B7B]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg w-fit">
            {(
              [
                ['all', 'الكل'],
                ['volcano', 'البراكين'],
                ['earthquake', 'الزلازل'],
                ['tectonics', 'الصفائح'],
              ] as Array<[TopicFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTopic(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  topic === key ? 'bg-white text-[#171A1D] shadow-sm' : 'text-[#525B63] hover:text-[#171A1D]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DDE1D9] rounded-xl p-8 text-center text-sm text-[#525B63]">
          لا يوجد مصطلح يطابق بحثك «{query}». جرّب كلمات مثل: بركان، صهارة، ريختر، موجات، حزام النار.
        </div>
      ) : (
        <div className="divide-y divide-[#DDE1D9] bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
          {filtered.map((item, idx) => {
            const isOpen = expandedId === item.id;
            return (
              <article key={item.id} className="transition-colors">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-[#FAFBF9] transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="text-xs font-mono tabular-nums text-[#525B63]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-lg font-bold text-[#171A1D]">{item.term}</h3>
                      <span className="text-xs text-[#525B63]">· {topicLabel(item.topic)}</span>
                      <span className="text-xs text-[#0E6B7B] font-medium">· {item.textbookRef}</span>
                      <span className="text-xs font-mono text-[#525B63] hidden sm:inline">· {item.englishOrigin}</span>
                    </div>
                    <p className="text-sm text-[#525B63] line-clamp-1">{item.etymology}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#525B63] shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#525B63] shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm border-t border-[#EFF1EC] bg-[#FAFBF9]">
                    <div className="space-y-3 pt-4">
                      <div>
                        <span className="text-xs font-semibold text-[#C8431F] block mb-1">
                          أصل التسمية ومعنى الكلمة
                        </span>
                        <p className="text-[#171A1D] leading-relaxed">{item.etymology}</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#0E6B7B] block mb-1">
                          ارتباط الاسم بالشكل والآلية
                        </span>
                        <p className="text-[#171A1D] leading-relaxed">{item.shapeLink}</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4">
                      <div>
                        <span className="text-xs font-semibold text-[#171A1D] block mb-1">
                          تشبيه تطبيقي من الحياة اليومية
                        </span>
                        <p className="text-[#525B63] leading-relaxed">{item.realLifeAnalogy}</p>
                      </div>
                      <div className="bg-white border border-[#E5E8E2] rounded-lg p-3.5 space-y-1">
                        <span className="text-xs font-semibold text-[#525B63] block">
                          انتبه من الفخ السطحي في الكتب
                        </span>
                        <p className="text-xs text-[#171A1D] leading-relaxed">{item.shallowBookTrap}</p>
                      </div>
                      <p className="text-xs text-[#525B63]">
                        <strong className="text-[#171A1D]">مثال واضح:</strong> {item.concreteExample}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
