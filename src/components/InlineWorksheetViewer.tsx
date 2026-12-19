import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Layers,
  Maximize2,
  Minimize2,
  Square,
  AlertCircle,
} from 'lucide-react';

interface ViewerPage {
  src: string;
  pageLabel: string;
  lessonTitle: string;
  textbookRef?: string;
  hasCorrection?: boolean;
  correctionHint?: string;
}

const ORIGINAL_PAGES: ViewerPage[] = [
  { src: '/solved-pages/orig-01.jpg', pageLabel: 'ورقة 43', lessonTitle: 'الدرس 26: ما البركان؟', textbookRef: 'ص 180–183' },
  { src: '/solved-pages/orig-02.jpg', pageLabel: 'ورقة 44', lessonTitle: 'تابع الدرس 26: البقع الساخنة وأجزاء البركان', textbookRef: 'ص 184–186' },
  { src: '/solved-pages/orig-03.jpg', pageLabel: 'ورقة 45', lessonTitle: 'الدرس 27: أنواع البراكين', textbookRef: 'ص 187–188' },
  { src: '/solved-pages/orig-04.jpg', pageLabel: 'ورقة 46', lessonTitle: 'تابع الدرس 27: تشكل الصهارة واللابة', textbookRef: 'ص 188–189' },
  {
    src: '/solved-pages/orig-05.jpg',
    pageLabel: 'ورقة 47',
    lessonTitle: 'الدرس 28: مكونات الصهارة والغازات واللزوجة',
    textbookRef: 'ص 190',
    hasCorrection: true,
    correctionHint: 'تصحيح بالأحمر: العوامل 5 فقط وليست 6 (الخانة 6 وصفٌ للعامل الخامس).',
  },
  {
    src: '/solved-pages/orig-06.jpg',
    pageLabel: 'ورقة 48',
    lessonTitle: 'الدرس 29: أنواع الصهارة',
    textbookRef: 'ص 191',
    hasCorrection: true,
    correctionHint: 'ملاحظة: الشكل 6-12 يصف الأنديزيتية بانفجارات (وسط).',
  },
  { src: '/solved-pages/orig-07.jpg', pageLabel: 'ورقة 49', lessonTitle: 'الدرس 30: الثورانات البركانية المتفجرة', textbookRef: 'ص 193–194' },
  { src: '/solved-pages/orig-08.jpg', pageLabel: 'ورقة 50', lessonTitle: 'الدرس 31: الأمواج الزلزالية', textbookRef: 'ص 196–197' },
  { src: '/solved-pages/orig-09.jpg', pageLabel: 'ورقة 51', lessonTitle: 'تابع الدرس 31: نشأة الأمواج وتصنيف الزلازل', textbookRef: 'ص 197–198' },
  {
    src: '/solved-pages/orig-10.jpg',
    pageLabel: 'ورقة 52',
    lessonTitle: 'الدرس 32: مقياس الزلازل ومخططه',
    textbookRef: 'ص 198–200',
    hasCorrection: true,
    correctionHint: 'تصحيح بالأحمر: الشكل 6-23 في ص 200 وليس ص 199.',
  },
  { src: '/solved-pages/orig-11.jpg', pageLabel: 'ورقة 53', lessonTitle: 'تابع الدرس 32: أدلة بنية الأرض الداخلية', textbookRef: 'ص 201–202' },
  { src: '/solved-pages/orig-12.jpg', pageLabel: 'ورقة 54', lessonTitle: 'الدرس 33: قياس الزلازل وشدتها', textbookRef: 'ص 204–206' },
  {
    src: '/solved-pages/orig-13.jpg',
    pageLabel: 'ورقة 55',
    lessonTitle: 'الدرس 34: تحديد موقع الزلزال والأحزمة',
    textbookRef: 'ص 206–208',
    hasCorrection: true,
    correctionHint: 'ملاحظة: الكتاب يذكر 4300 km (ص 206) و4500 km (ص 207) لنفس الـ 8 دقائق.',
  },
  { src: '/solved-pages/orig-14.jpg', pageLabel: 'ورقة 56', lessonTitle: 'الدرس 35: الزلازل والمجتمع والخطر الزلزالي', textbookRef: 'ص 210–214' },
  { src: '/solved-pages/orig-15.jpg', pageLabel: 'ورقة 57', lessonTitle: 'تابع الدرس 35: توقع الزلازل والفجوات', textbookRef: 'ص 215–216' },
  {
    src: '/solved-pages/orig-16.jpg',
    pageLabel: 'ورقة 58',
    lessonTitle: 'واجب 6 (صفحة 1): تصحيح المصطلحات والإكمال والاختيار',
    textbookRef: 'ص 180–216',
    hasCorrection: true,
    correctionHint: 'شطب وتصحيح المصطلحات الـ 4 الخاطئة بالأحمر + حل الإكمال والمطابقة والاختيار 1–3.',
  },
  {
    src: '/solved-pages/orig-17.jpg',
    pageLabel: 'ورقة 59',
    lessonTitle: 'واجب 6 (صفحة 2): الاختيار من متعدد 4–13',
    textbookRef: 'ص 180–216',
    hasCorrection: true,
    correctionHint: 'رصد سقوط رقم السؤال بين 8 و9، وتصحيح تكرار الحرف (ج) في السؤال 12 إلى (د).',
  },
];

const GUIDE_PAGES: ViewerPage[] = [
  { src: '/solved-pages/guide-01.jpg', pageLabel: 'صفحة 1', lessonTitle: 'الغلاف وفهرس المحتويات' },
  { src: '/solved-pages/guide-02.jpg', pageLabel: 'صفحة 2', lessonTitle: 'تقرير الأخطاء والملاحظات الستة في الأوراق' },
  { src: '/solved-pages/guide-03.jpg', pageLabel: 'صفحة 3', lessonTitle: 'حل الدرسين 26 و 27 (البراكين)' },
  { src: '/solved-pages/guide-04.jpg', pageLabel: 'صفحة 4', lessonTitle: 'حل الدروس 28 و 29 و 30 (الصهارة والثورانات)' },
  { src: '/solved-pages/guide-05.jpg', pageLabel: 'صفحة 5', lessonTitle: 'حل الدرسين 31 و 32 (الأمواج ومقياس الزلازل)' },
  { src: '/solved-pages/guide-06.jpg', pageLabel: 'صفحة 6', lessonTitle: 'حل الدروس 33 و 34 و 35 (القياس والموقع والخطر)' },
  { src: '/solved-pages/guide-07.jpg', pageLabel: 'صفحة 7', lessonTitle: 'ملخص حل واجب 6 (الجزء 1)' },
  { src: '/solved-pages/guide-08.jpg', pageLabel: 'صفحة 8', lessonTitle: 'ملخص حل واجب 6 (الجزء 2)' },
  { src: '/solved-pages/guide-09.jpg', pageLabel: 'صفحة 9', lessonTitle: 'ملحق: جدول مقياس ميركالي المعدّل (I–XII)' },
];

type DeckId = 'original' | 'guide';
type ViewMode = 'single' | 'all';

interface InlineWorksheetViewerProps {
  deck?: DeckId;
  onDeckChange?: (deck: DeckId) => void;
}

export function InlineWorksheetViewer({
  deck: controlledDeck,
  onDeckChange,
}: InlineWorksheetViewerProps) {
  const [internalDeck, setInternalDeck] = useState<DeckId>('original');
  const deck = controlledDeck ?? internalDeck;
  const setDeck = (next: DeckId) => {
    setInternalDeck(next);
    onDeckChange?.(next);
    setPageIndex(0);
    setZoomed(false);
  };

  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [zoomed, setZoomed] = useState<boolean>(false);

  const pages = deck === 'original' ? ORIGINAL_PAGES : GUIDE_PAGES;
  const safeIndex = Math.min(pageIndex, pages.length - 1);
  const current = pages[safeIndex];
  const downloadUrl =
    deck === 'original'
      ? '/original-worksheets-solved.pdf'
      : '/solved-worksheets-volcanoes-earthquakes.pdf';
  const downloadName =
    deck === 'original'
      ? 'original-worksheets-solved.pdf'
      : 'solved-worksheets-volcanoes-earthquakes.pdf';

  useEffect(() => {
    setPageIndex(0);
    setZoomed(false);
  }, [deck]);

  const goPrev = () => {
    setPageIndex((i) => Math.max(0, i - 1));
  };
  const goNext = () => {
    setPageIndex((i) => Math.min(pages.length - 1, i + 1));
  };

  return (
    <section
      id="inline-worksheet-viewer"
      data-testid="inline-worksheet-viewer"
      className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden scroll-mt-20"
    >
      {/* Top Deck Switcher */}
      <div className="px-4 sm:px-6 pt-4 pb-0 border-b border-[#DDE1D9] bg-[#FAFBF9] flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setDeck('original')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              deck === 'original'
                ? 'border-[#C8431F] text-[#171A1D]'
                : 'border-transparent text-[#525B63] hover:text-[#171A1D]'
            }`}
          >
            الأوراق الأصلية محلولة (17 صفحة)
          </button>
          <button
            type="button"
            onClick={() => setDeck('guide')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              deck === 'guide'
                ? 'border-[#0E6B7B] text-[#171A1D]'
                : 'border-transparent text-[#525B63] hover:text-[#171A1D]'
            }`}
          >
            ملخص الحلول المرتّب (9 صفحات)
          </button>
        </div>

        <a
          href={downloadUrl}
          download={downloadName}
          className="mb-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#171A1D] bg-white border border-[#DDE1D9] hover:border-[#0E6B7B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#0E6B7B]" aria-hidden="true" />
          تحميل نسخة PDF
        </a>
      </div>

      {/* Controls Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#E5E8E2] bg-white flex flex-wrap items-center justify-between gap-3">
        {/* Lesson / Page Jump Dropdown */}
        <div className="flex items-center gap-2 min-w-0 flex-1 max-w-md">
          <label htmlFor="viewer-page-select" className="text-xs font-semibold text-[#525B63] whitespace-nowrap">
            انتقل إلى:
          </label>
          <select
            id="viewer-page-select"
            value={safeIndex}
            onChange={(e) => {
              const idx = Number(e.target.value);
              setPageIndex(idx);
              if (viewMode === 'all') {
                const target = document.getElementById(`solved-sheet-${deck}-${idx}`);
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="flex-1 min-w-0 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#171A1D] bg-[#FAFBF9] border border-[#DDE1D9] rounded-lg focus:outline-none focus:border-[#0E6B7B]"
          >
            {pages.map((p, idx) => (
              <option key={p.src} value={idx}>
                {p.pageLabel} — {p.lessonTitle}
                {p.hasCorrection ? ' ★ تصحيح' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Mode, Prev/Next, Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-[#DDE1D9] rounded-lg overflow-hidden bg-[#FAFBF9]">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'single'
                  ? 'bg-[#171A1D] text-white'
                  : 'text-[#525B63] hover:text-[#171A1D]'
              }`}
              title="عرض صفحة واحدة"
            >
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
              صفحة بصفحة
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('all');
                setZoomed(false);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-[#171A1D] text-white'
                  : 'text-[#525B63] hover:text-[#171A1D]'
              }`}
              title="عرض جميع الصفحات بالتتابع"
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              عرض الكل
            </button>
          </div>

          {viewMode === 'single' && (
            <>
              <div className="inline-flex items-center gap-1 border border-[#DDE1D9] rounded-lg bg-[#FAFBF9] px-1 py-0.5">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={safeIndex === 0}
                  aria-label="الصفحة السابقة"
                  className="p-1 text-[#171A1D] hover:bg-[#EFF1EC] rounded disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-2 text-xs font-bold tabular-nums text-[#171A1D] whitespace-nowrap" dir="ltr">
                  {safeIndex + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={safeIndex === pages.length - 1}
                  aria-label="الصفحة التالية"
                  className="p-1 text-[#171A1D] hover:bg-[#EFF1EC] rounded disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#171A1D] bg-[#FAFBF9] border border-[#DDE1D9] hover:border-[#0E6B7B] rounded-lg transition-colors cursor-pointer"
              >
                {zoomed ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ملائم
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    تكبير
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Viewer Surface */}
      <div className="bg-[#EEF0EB] p-3 sm:p-6">
        {viewMode === 'single' ? (
          <div className="space-y-3">
            {/* Page Caption */}
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#171A1D]">{current.pageLabel}</span>
                <span aria-hidden="true" className="text-[#9AA3A9]">·</span>
                <span className="font-semibold text-[#171A1D]">{current.lessonTitle}</span>
                {current.textbookRef && (
                  <>
                    <span aria-hidden="true" className="text-[#9AA3A9]">·</span>
                    <span className="text-[#525B63]">الكتاب {current.textbookRef}</span>
                  </>
                )}
              </div>
              {current.hasCorrection && current.correctionHint && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8431F]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {current.correctionHint}
                </span>
              )}
            </div>

            {/* Rendered Sheet */}
            <div className={`overflow-x-auto ${zoomed ? 'pb-2' : ''}`}>
              <div
                onClick={() => setZoomed((z) => !z)}
                title={zoomed ? 'اضغط لإرجاع الحجم الطبيعي' : 'اضغط لتكبير الورقة'}
                className={`mx-auto bg-white border border-[#D4D9CF] rounded-lg shadow-sm overflow-hidden transition-all cursor-zoom-in ${
                  zoomed ? 'w-[1200px] max-w-none cursor-zoom-out' : 'max-w-4xl w-full'
                }`}
              >
                <img
                  key={current.src}
                  src={current.src}
                  alt={`${current.pageLabel} — ${current.lessonTitle}`}
                  className="block w-full h-auto select-none"
                />
              </div>
            </div>

            {/* Bottom Quick Pager */}
            <div className="max-w-4xl mx-auto pt-1 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goPrev}
                disabled={safeIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#171A1D] bg-white border border-[#DDE1D9] hover:border-[#0E6B7B] rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
                الصفحة السابقة
              </button>
              <span className="text-xs font-semibold text-[#525B63] tabular-nums">
                صفحة {safeIndex + 1} من {pages.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={safeIndex === pages.length - 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#171A1D] hover:bg-[#2F353C] rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                الصفحة التالية
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            {pages.map((p, idx) => (
              <figure
                key={p.src}
                id={`solved-sheet-${deck}-${idx}`}
                className="space-y-2 scroll-mt-24"
              >
                <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#171A1D]">{p.pageLabel}</span>
                    <span aria-hidden="true" className="text-[#9AA3A9]">·</span>
                    <span className="font-semibold text-[#171A1D]">{p.lessonTitle}</span>
                    {p.textbookRef && (
                      <>
                        <span aria-hidden="true" className="text-[#9AA3A9]">·</span>
                        <span className="text-[#525B63]">الكتاب {p.textbookRef}</span>
                      </>
                    )}
                  </div>
                  {p.hasCorrection && p.correctionHint && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C8431F]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {p.correctionHint}
                    </span>
                  )}
                </figcaption>
                <div className="bg-white border border-[#D4D9CF] rounded-lg shadow-sm overflow-hidden">
                  <img
                    src={p.src}
                    alt={`${p.pageLabel} — ${p.lessonTitle}`}
                    loading="lazy"
                    className="block w-full h-auto"
                  />
                </div>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
