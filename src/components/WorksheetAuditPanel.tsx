import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  Trash2,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Download,
} from 'lucide-react';
import {
  EXACT_WORKSHEET_LESSONS,
  WORKSHEET_PDF_AUDIT_NOTES,
  type ExactWorksheetErrorNote,
  type ExactWorksheetLesson,
} from '../data/exactWorksheetsData';
import { InlineWorksheetViewer } from './InlineWorksheetViewer';

interface UploadedFile {
  name: string;
  mimeType: string;
  dataBase64: string;
  sizeKB: number;
}

interface AnalyzedItem {
  questionNumber: string;
  topic: 'البراكين' | 'الزلازل';
  status: 'صحيح' | 'خطأ' | 'ناقص' | 'غير محلول';
  questionText: string;
  existingAnswer: string;
  correctedAnswer: string;
  errorExplanation: string;
  semanticWhy: string;
  realLifeExample: string;
  referenceHint: string;
}

interface AnalysisResult {
  referenceUsed: string;
  summary: string;
  skippedOutOfScopeCount: number;
  items: AnalyzedItem[];
}

const ACCEPTED_TYPES = '.pdf,.png,.jpg,.jpeg,.webp,.txt';

function readFileAsBase64(file: File): Promise<UploadedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      const dataBase64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      const mimeType = file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'text/plain');
      resolve({
        name: file.name,
        mimeType,
        dataBase64,
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
      });
    };
    reader.onerror = () => reject(new Error(`تعذرت قراءة الملف ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function StatusLabel({ status }: { status: 'صحيح' | 'خطأ' | 'ناقص' | 'غير محلول' }) {
  if (status === 'صحيح') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B7B]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        حل صحيح
      </span>
    );
  }
  if (status === 'خطأ') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8431F]">
        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
        يحتوي خطأ (مصحّح)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A5212]">
      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
      {status === 'ناقص' ? 'حل ناقص' : 'غير محلول'}
    </span>
  );
}

function IssueTypeText({ type }: { type: ExactWorksheetErrorNote['issueType'] }) {
  const colorClass =
    type === 'خطأ علمي/صياغي'
      ? 'text-[#C8431F]'
      : type === 'خطأ رقم صفحة'
        ? 'text-[#7A5212]'
        : type === 'خطأ ترقيم/مطبعي'
          ? 'text-[#962D12]'
          : 'text-[#0E6B7B]';

  return <span className={`text-xs font-semibold ${colorClass}`}>{type}</span>;
}

type LessonFilter = 'all' | 'volcano' | 'quake' | 'hw6' | 'flagged';

export function WorksheetAuditPanel() {
  // Exact textbook & worksheet state
  const [lessonFilter, setLessonFilter] = useState<LessonFilter>('all');
  const [openLessonId, setOpenLessonId] = useState<string>('l28');
  const [showErrors, setShowErrors] = useState<boolean>(true);
  const [viewerDeck, setViewerDeck] = useState<'original' | 'guide'>('original');

  const jumpToViewer = (deck: 'original' | 'guide') => {
    setViewerDeck(deck);
    document.getElementById('inline-worksheet-viewer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Optional live analyzer state for additional worksheets
  const [referenceFiles, setReferenceFiles] = useState<UploadedFile[]>([]);
  const [referenceText, setReferenceText] = useState('');
  const [worksheetFiles, setWorksheetFiles] = useState<UploadedFile[]>([]);
  const [worksheetText, setWorksheetText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formError, setFormError] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const refInputRef = useRef<HTMLInputElement | null>(null);
  const wsInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesSelected = async (
    e: ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<UploadedFile[]>>
  ) => {
    setFormError('');
    const list = e.target.files;
    if (!list || list.length === 0) return;
    try {
      const parsed: UploadedFile[] = [];
      for (const file of Array.from(list).slice(0, 4)) {
        if (file.size > 8 * 1024 * 1024) {
          setFormError(`حجم الملف «${file.name}» أكبر من 8 ميجابايت.`);
          continue;
        }
        parsed.push(await readFileAsBase64(file));
      }
      setter((prev) => [...prev, ...parsed].slice(0, 4));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'تعذّر تحميل الملف.');
    }
    e.target.value = '';
  };

  const handleAnalyzeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setAnalysisResult(null);

    if (worksheetFiles.length === 0 && worksheetText.trim().length === 0) {
      setFormError('يرجى رفع ورقة العمل (PDF أو صورة أو نص) أو لصق أسئلتها وحلولها في المربع المخصص قبل الضغط على التحليل.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceText: referenceText.trim(),
          referenceFiles: referenceFiles.map(({ name, mimeType, dataBase64 }) => ({
            name,
            mimeType,
            dataBase64,
          })),
          worksheetText: worksheetText.trim(),
          worksheetFiles: worksheetFiles.map(({ name, mimeType, dataBase64 }) => ({
            name,
            mimeType,
            dataBase64,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || 'تعذّر إتمام تحليل أوراق العمل. تأكد من وضوح الملفات وأعد المحاولة.');
        return;
      }
      setAnalysisResult(data as AnalysisResult);
    } catch {
      setFormError('حدث خطأ في الاتصال بالخادم أثناء تحليل أوراق العمل. يرجى إعادة المحاولة.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredLessons = useMemo<ExactWorksheetLesson[]>(() => {
    return EXACT_WORKSHEET_LESSONS.filter((lesson) => {
      if (lessonFilter === 'volcano') return lesson.group === 'البراكين';
      if (lessonFilter === 'quake') return lesson.group === 'الزلازل';
      if (lessonFilter === 'hw6') return lesson.group === 'الواجب الشامل';
      if (lessonFilter === 'flagged') return lesson.items.some((qa) => qa.hasErrorFlag);
      return true;
    });
  }, [lessonFilter]);

  const totalQuestionsCount = useMemo(
    () => EXACT_WORKSHEET_LESSONS.reduce((acc, l) => acc + l.items.length, 0),
    []
  );

  return (
    <div className="space-y-12">
      {/* Intro Heading + Scope Summary */}
      <section className="space-y-3 max-w-3xl">
        <p className="text-xs font-medium text-[#525B63]">
          ثانوية محمد بن واسع · علم الأرض والفضاء (1-1) · الفصل السادس (ص 180–216)
        </p>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#171A1D] leading-tight">
          حل وتصحيح أوراق عمل البراكين والزلازل من كتابك مباشرة
        </h1>
        <p className="text-sm sm:text-base text-[#525B63] leading-relaxed">
          تمت مطابقة أوراق العمل <strong className="text-[#171A1D]">الدروس 26–35 وواجب 6 فقط</strong> كلمةً بكلمة مع صفحات الكتاب المرفق (<span className="font-mono tabular-nums">180–216</span>)، وتصحيح الأخطاء العلمية والترقيمية وأرقام الصفحات مع شرح المعنى خلف كل إجابة.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#525B63]">
          <span>
            الدروس المحلولة: <strong className="text-[#171A1D] font-mono tabular-nums">{EXACT_WORKSHEET_LESSONS.length}</strong> (26–35 + واجب 6)
          </span>
          <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
          <span>
            البنود المحلولة: <strong className="text-[#171A1D] font-mono tabular-nums">{totalQuestionsCount}</strong>
          </span>
          <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
          <span>
            الأخطاء والملاحظات المرصودة: <strong className="text-[#C8431F] font-mono tabular-nums">{WORKSHEET_PDF_AUDIT_NOTES.length}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="/original-worksheets-solved.pdf"
            download="original-worksheets-solved.pdf"
            data-testid="download-solved-pdf-btn"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#C8431F] hover:bg-[#A93516] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            تحميل الأوراق الأصلية محلولة (17 صفحة)
          </a>
          <button
            type="button"
            onClick={() => jumpToViewer('original')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#171A1D] bg-white border border-[#DDE1D9] hover:border-[#0E6B7B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            عرض الأوراق في الصفحة
          </button>
          <button
            type="button"
            onClick={() => jumpToViewer('guide')}
            className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-semibold text-[#0E6B7B] hover:text-[#0B5562] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            عرض الملخص المرتّب (9 صفحات)
          </button>
        </div>
      </section>

      {/* Embedded In-Page Solved Worksheets Viewer (zero external PDF server dependency) */}
      <InlineWorksheetViewer deck={viewerDeck} onDeckChange={setViewerDeck} />

      {/* Section 1: 6 Exact Errors & Notes Caught in the PDFs */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowErrors((prev) => !prev)}
          aria-expanded={showErrors}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-right bg-[#FAFBF9] hover:bg-[#F3F5F0] transition-colors cursor-pointer"
        >
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#C8431F]">
              تقرير المطابقة الحرفية بين الأوراق والكتاب
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#171A1D]">
              أخطاء وملاحظات مكتشفة في أوراق العمل ({WORKSHEET_PDF_AUDIT_NOTES.length} نقاط دقيقة)
            </h2>
          </div>
          {showErrors ? (
            <ChevronUp className="w-5 h-5 text-[#525B63] shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#525B63] shrink-0" aria-hidden="true" />
          )}
        </button>

        {showErrors && (
          <div className="divide-y divide-[#E5E8E2] border-t border-[#DDE1D9]">
            {WORKSHEET_PDF_AUDIT_NOTES.map((note, idx) => (
              <article key={note.id} className="p-5 sm:px-6 space-y-2.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono tabular-nums text-xs font-bold text-[#525B63]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
                    <span className="font-bold text-[#171A1D]">{note.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <IssueTypeText type={note.issueType} />
                    <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
                    <span className="text-[#525B63]">المرجع: {note.textbookRef}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3.5 space-y-1">
                    <span className="text-xs font-semibold text-[#525B63] block">ما ورد في الورقة / الكتاب</span>
                    <p className="text-xs sm:text-sm text-[#171A1D] leading-relaxed">{note.worksheetText}</p>
                  </div>
                  <div className="bg-[#F4F9FA] border border-[#CFE2E6] rounded-lg p-3.5 space-y-1">
                    <span className="text-xs font-semibold text-[#0E6B7B] block">التصحيح المعتمد</span>
                    <p className="text-xs sm:text-sm text-[#171A1D] leading-relaxed">{note.correction}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Complete Solved Lessons (26–35 + HW 6) */}
      <section className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-[#525B63]">
              الحلول النموذجية الكاملة · مع رقم الصفحة والتفسير المعنوي
            </p>
            <h2 className="text-2xl font-bold text-[#171A1D]">
              أوراق العمل المحلولة درساً بدرس (26–35 + واجب 6)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg w-fit">
            {(
              [
                ['all', 'الكل (11)'],
                ['volcano', 'البراكين (26–30)'],
                ['quake', 'الزلازل (31–35)'],
                ['hw6', 'واجب 6'],
                ['flagged', 'بها تصحيح'],
              ] as Array<[LessonFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLessonFilter(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lessonFilter === key
                    ? 'bg-white text-[#171A1D] shadow-sm'
                    : 'text-[#525B63] hover:text-[#171A1D]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#DDE1D9] bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
          {filteredLessons.map((lesson) => {
            const isOpen = openLessonId === lesson.id;
            const flaggedCount = lesson.items.filter((i) => i.hasErrorFlag).length;
            return (
              <article key={lesson.id}>
                <button
                  type="button"
                  onClick={() => setOpenLessonId(isOpen ? '' : lesson.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-right hover:bg-[#FAFBF9] transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap text-xs text-[#525B63]">
                      <span className="font-semibold text-[#0E6B7B]">{lesson.group}</span>
                      <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
                      <span>أوراق العمل: {lesson.worksheetPages}</span>
                      <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
                      <span>الكتاب: {lesson.textbookPages}</span>
                      {flaggedCount > 0 && (
                        <>
                          <span aria-hidden="true" className="text-[#DDE1D9]">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#C8431F]">
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            يتضمن تنبيه تصحيح
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#171A1D]">
                      {lesson.lessonTitle}
                    </h3>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#525B63] shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#525B63] shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#EFF1EC] bg-[#FAFBF9] space-y-4">
                    <div className="flex items-start gap-2 text-xs text-[#525B63] bg-white border border-[#E5E8E2] rounded-lg px-4 py-3">
                      <BookOpen className="w-4 h-4 text-[#0E6B7B] shrink-0 mt-0.5" aria-hidden="true" />
                      <p className="leading-relaxed">
                        <strong className="text-[#171A1D]">فكرة الدرس المعنوية:</strong> {lesson.summaryTip}
                      </p>
                    </div>

                    <div className="divide-y divide-[#E5E8E2] bg-white border border-[#E5E8E2] rounded-xl overflow-hidden">
                      {lesson.items.map((qa, idx) => (
                        <div key={`${lesson.id}-${idx}`} className="p-4 sm:p-5 space-y-2 text-sm">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-bold text-[#171A1D] leading-snug flex-1">
                              {qa.prompt}
                            </h4>
                            <span className="text-xs text-[#525B63] shrink-0">{qa.textbookPage}</span>
                          </div>

                          <p className="text-[#0E6B7B] leading-relaxed">
                            <strong className="text-[#171A1D]">الإجابة: </strong>
                            {qa.answer}
                          </p>

                          {qa.semanticWhy && (
                            <p className="text-xs text-[#525B63] leading-relaxed">
                              <strong className="text-[#171A1D]">لماذا؟ (الفهم المعنوي): </strong>
                              {qa.semanticWhy}
                            </p>
                          )}

                          {qa.hasErrorFlag && qa.errorNote && (
                            <div className="flex items-start gap-2 text-xs text-[#962D12] bg-[#FBECE8] border border-[#EBC0B4] rounded-lg px-3 py-2 mt-1">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                              <span className="leading-relaxed">
                                <strong>تنبيه تصحيح: </strong>
                                {qa.errorNote}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Optional Live Analyzer for Future Worksheets */}
      <section
        id="upload-analyzer"
        className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-[#525B63]">
            أداة إضافية لأي أوراق عمل جديدة أو صور حلولك اليدوية
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
            هل لديك ورقة عمل إضافية أو حل مكتوب تريد مراجعته؟
          </h2>
          <p className="text-sm text-[#525B63] leading-relaxed">
            ارفع صورة حلّك أو ملف PDF إضافي وسيقوم النظام بمطابقته مع نطاق <strong className="text-[#171A1D]">البراكين والزلازل فقط</strong> وإعطائك التصحيح والتفسير المعنوي.
          </p>
        </div>

        <form onSubmit={handleAnalyzeSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3 bg-[#F6F7F4] border border-[#E5E8E2] rounded-xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#171A1D]">
                  1. ملف علوم الأرض (المرجع الأساسي)
                </h3>
                <span className="text-xs text-[#525B63]">اختياري للتدقيق الحرفي</span>
              </div>

              <input
                ref={refInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                multiple
                onChange={(e) => handleFilesSelected(e, setReferenceFiles)}
                className="hidden"
                aria-label="رفع ملف علوم الأرض المرجعي"
              />
              <button
                type="button"
                onClick={() => refInputRef.current?.click()}
                className="w-full py-4 px-4 border border-dashed border-[#B7BDB4] hover:border-[#0E6B7B] bg-white rounded-lg text-sm text-[#171A1D] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#0E6B7B]" aria-hidden="true" />
                اختر PDF أو صور صفحات الكتاب (حتى 4 ملفات)
              </button>

              {referenceFiles.length > 0 && (
                <ul className="space-y-1.5 text-xs">
                  {referenceFiles.map((f, i) => (
                    <li
                      key={`${f.name}-${i}`}
                      className="flex items-center justify-between gap-2 bg-white border border-[#E5E8E2] rounded-md px-3 py-2"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-[#0E6B7B] shrink-0" aria-hidden="true" />
                        <span className="truncate">{f.name}</span>
                        <span className="text-[#525B63] font-mono tabular-nums shrink-0">
                          {f.sizeKB} KB
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setReferenceFiles((prev) => prev.filter((_, idx) => idx !== i))}
                        aria-label={`حذف الملف ${f.name}`}
                        className="text-[#525B63] hover:text-[#C8431F] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div>
                <label htmlFor="ref-text" className="block text-xs text-[#525B63] mb-1">
                  أو الصق مقتطفاً من الكتاب المرجعي هنا:
                </label>
                <textarea
                  id="ref-text"
                  rows={3}
                  value={referenceText}
                  onChange={(e) => setReferenceText(e.target.value)}
                  placeholder="مثال: تعريف الصهارة واللابة وأنواع البراكين من كتابك..."
                  className="w-full p-3 text-sm bg-white border border-[#DDE1D9] rounded-lg focus:outline-none focus:border-[#0E6B7B]"
                />
              </div>
            </div>

            <div className="space-y-3 bg-[#F6F7F4] border border-[#E5E8E2] rounded-xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#171A1D]">
                  2. أوراق العمل / الحلول المراد تصحيحها
                </h3>
                <span className="text-xs text-[#C8431F] font-semibold">مطلوب للتحليل</span>
              </div>

              <input
                ref={wsInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                multiple
                onChange={(e) => handleFilesSelected(e, setWorksheetFiles)}
                className="hidden"
                aria-label="رفع أوراق العمل والحلول"
              />
              <button
                type="button"
                onClick={() => wsInputRef.current?.click()}
                className="w-full py-4 px-4 border border-dashed border-[#B7BDB4] hover:border-[#C8431F] bg-white rounded-lg text-sm text-[#171A1D] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#C8431F]" aria-hidden="true" />
                ارفع صور أو PDF أوراق العمل (مع الحل إن وجد)
              </button>

              {worksheetFiles.length > 0 && (
                <ul className="space-y-1.5 text-xs">
                  {worksheetFiles.map((f, i) => (
                    <li
                      key={`${f.name}-${i}`}
                      className="flex items-center justify-between gap-2 bg-white border border-[#E5E8E2] rounded-md px-3 py-2"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-[#C8431F] shrink-0" aria-hidden="true" />
                        <span className="truncate">{f.name}</span>
                        <span className="text-[#525B63] font-mono tabular-nums shrink-0">
                          {f.sizeKB} KB
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setWorksheetFiles((prev) => prev.filter((_, idx) => idx !== i))}
                        aria-label={`حذف الملف ${f.name}`}
                        className="text-[#525B63] hover:text-[#C8431F] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div>
                <label htmlFor="ws-text" className="block text-xs text-[#525B63] mb-1">
                  أو اكتب / الصق أسئلة ورقة العمل وحلك الحالي:
                </label>
                <textarea
                  id="ws-text"
                  rows={3}
                  value={worksheetText}
                  onChange={(e) => setWorksheetText(e.target.value)}
                  placeholder="مثال: س1: ما الفرق بين البؤرة والمركز السطحي؟ حلي: البؤرة على السطح والمركز تحت الأرض..."
                  className="w-full p-3 text-sm bg-white border border-[#DDE1D9] rounded-lg focus:outline-none focus:border-[#C8431F]"
                />
              </div>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-4 text-sm text-[#962D12] bg-[#FBECE8] border border-[#EBC0B4] rounded-lg"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#525B63]">
              يتم تجاهل أي أسئلة خارج نطاق درسي البراكين والزلازل تلقائياً مع عرض عددها في التقرير.
            </p>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#C8431F] hover:bg-[#A93516] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  جارٍ تدقيق الأوراق وحلها...
                </>
              ) : (
                'حل وتصحيح أوراق العمل'
              )}
            </button>
          </div>
        </form>

        {analysisResult && (
          <div className="pt-6 border-t border-[#DDE1D9] space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-[#171A1D]">نتيجة الحل والتصحيح المعنوي</h3>
              <p className="text-xs text-[#525B63]">
                المرجع المستخدم: {analysisResult.referenceUsed}
                {analysisResult.skippedOutOfScopeCount > 0 && (
                  <> · تم استبعاد {analysisResult.skippedOutOfScopeCount} أسئلة خارج البراكين والزلازل</>
                )}
              </p>
              <p className="text-sm text-[#171A1D] leading-relaxed">{analysisResult.summary}</p>
            </div>

            <div className="divide-y divide-[#DDE1D9] border border-[#DDE1D9] rounded-xl overflow-hidden">
              {analysisResult.items.map((item, i) => (
                <div key={`${item.questionNumber}-${i}`} className="p-5 bg-[#FAFBF9] space-y-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#171A1D]">{item.questionNumber}</span>
                      <span className="text-xs text-[#525B63]">· {item.topic}</span>
                    </div>
                    <StatusLabel status={item.status} />
                  </div>
                  <p className="font-semibold text-[#171A1D]">{item.questionText}</p>
                  {item.existingAnswer && (
                    <p className="text-xs text-[#525B63]">
                      <strong className="text-[#171A1D]">الحل الموجود سابقاً:</strong> {item.existingAnswer}
                    </p>
                  )}
                  <p className="text-[#171A1D] leading-relaxed">
                    <strong className="text-[#0E6B7B]">الحل الصحيح:</strong> {item.correctedAnswer}
                  </p>
                  {item.errorExplanation && (
                    <p className="text-xs text-[#962D12] leading-relaxed">
                      <strong>سبب الخطأ/الملاحظة:</strong> {item.errorExplanation}
                    </p>
                  )}
                  <p className="text-xs text-[#171A1D] leading-relaxed">
                    <strong>الفهم المعنوي وأصل التسمية:</strong> {item.semanticWhy}
                  </p>
                  <p className="text-xs text-[#525B63]">
                    <strong className="text-[#171A1D]">مثال واقعي:</strong> {item.realLifeExample} ·{' '}
                    <span>المرجع: {item.referenceHint}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
