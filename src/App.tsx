import { useState } from 'react';
import { ArrowLeft, Download, Menu, X } from 'lucide-react';
import { VolcanoLab } from './components/VolcanoLab';
import { EarthquakeLab } from './components/EarthquakeLab';
import { PlateBoundariesExplorer } from './components/PlateBoundariesExplorer';
import { WaveMotionSimulator } from './components/WaveMotionSimulator';
import { QuickComparisons } from './components/QuickComparisons';
import { HazardsAndSaudiAtlas } from './components/HazardsAndSaudiAtlas';
import { SemanticSummary } from './components/SemanticSummary';
import { WorksheetAuditPanel } from './components/WorksheetAuditPanel';
import { AppliedQuiz } from './components/AppliedQuiz';

type ActiveView = 'overview' | 'volcanoes' | 'earthquakes' | 'worksheets';

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'overview', label: 'الملخص التفاعلي' },
  { id: 'volcanoes', label: 'البراكين' },
  { id: 'earthquakes', label: 'الزلازل' },
  { id: 'worksheets', label: 'أوراق العمل' },
];

export default function App() {
  const [view, setView] = useState<ActiveView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateTo = (next: ActiveView) => {
    setView(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F4] text-[#171A1D]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F6F7F4]/95 backdrop-blur-sm border-b border-[#DDE1D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('overview')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#171A1D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            فهم الأرض
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7 text-sm font-semibold">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#C8431F] text-[#171A1D]'
                      : 'border-transparent text-[#525B63] hover:text-[#171A1D]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('worksheets')}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-[#171A1D] hover:bg-[#2F353C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              حل الأوراق
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              className="md:hidden p-2 rounded-lg text-[#171A1D] hover:bg-[#EFF1EC] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <nav
            aria-label="قائمة الهاتف"
            className="md:hidden border-t border-[#DDE1D9] bg-white px-4 py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`text-right px-3 py-2.5 text-sm font-semibold rounded-lg cursor-pointer ${
                  view === item.id ? 'bg-[#EFF1EC] text-[#171A1D]' : 'text-[#525B63]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {view === 'overview' && (
          <div className="space-y-14 sm:space-y-16">
            {/* Editorial Split Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#525B63]">
                    الفصل السادس (ص 180–216) · أوراق العمل 26–35 وواجب 6 · فهم معنوي وتطبيقي
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.2] text-[#171A1D]">
                    لا تحفظ البراكين والزلازل كنصوصٍ جامدة؛ شاهدها تتفاعل وافهم أسماءها
                  </h1>
                  <p className="text-base text-[#525B63] leading-relaxed max-w-xl">
                    كل مفهوم في هذا الأطلس يربط لك بين <strong className="text-[#171A1D]">أصل التسمية والشكل والآلية</strong>، ويضم حلّاً كاملاً ومُدقّقاً لأوراق العمل (<span className="font-mono tabular-nums">26–35</span> وواجب <span className="font-mono tabular-nums">6</span>) مع رصد الأخطاء وتصحيحها مباشرة من كتابك.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('volcanoes')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#C8431F] hover:bg-[#A93516] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    ابدأ محاكاة البركان
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('earthquakes')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#171A1D] bg-white border border-[#DDE1D9] hover:border-[#0E6B7B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    مختبر الزلازل والموجات
                  </button>
                  <a
                    href="/original-worksheets-solved.pdf"
                    download="original-worksheets-solved.pdf"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#0E6B7B] hover:text-[#0B5562] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    تحميل الأوراق الأصلية محلولة (PDF)
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-3 flex flex-col">
                <div className="rounded-lg overflow-hidden bg-[#F6F7F4] flex-1 min-h-[260px]">
                  <img
                    src="/src/assets/images/hero_volcano_atlas_1797687901315.jpg"
                    alt="مقطع عرضي علمي لبركان نشط يُظهر غرفة الصهارة والمدخنة وطبقات الصخور"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-[#525B63] pt-3 px-1">
                  مقطع عرضي يربط بين غرفة الصهارة في العمق وطبقات اللافا والرماد التي تبني شكل الجبل فوق السطح.
                </p>
              </div>
            </section>

            {/* Full-Width 3-Pillar Interactive Entry Strip */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start border-y border-[#DDE1D9] py-7">
              <button
                type="button"
                onClick={() => navigateTo('volcanoes')}
                className="text-right space-y-1.5 group cursor-pointer flex flex-col items-start"
              >
                <span className="text-xs font-mono tabular-nums text-[#C8431F] font-semibold">01. البراكين</span>
                <h2 className="text-lg font-bold text-[#171A1D] group-hover:text-[#C8431F] transition-colors">
                  السيليكا والغاز يحددان الشكل
                </h2>
                <p className="text-sm text-[#525B63] leading-relaxed">
                  حرّك المنزلقات وشاهد كيف يتحول الجبل بين الدرعي والمخروطي والمركّب أو ينهار إلى كالديرا.
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('earthquakes')}
                className="text-right space-y-1.5 group cursor-pointer flex flex-col items-start"
              >
                <span className="text-xs font-mono tabular-nums text-[#0E6B7B] font-semibold">02. الزلازل</span>
                <h2 className="text-lg font-bold text-[#171A1D] group-hover:text-[#0E6B7B] transition-colors">
                  الفوالق وراسم الموجات الحي
                </h2>
                <p className="text-sm text-[#525B63] leading-relaxed">
                  جرّب قوى الشد والضغط والقصّ، وقارن فرق الطاقة الهائل على مقياس ريختر اللوغاريتمي.
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('worksheets')}
                className="text-right space-y-1.5 group cursor-pointer flex flex-col items-start"
              >
                <span className="text-xs font-mono tabular-nums text-[#171A1D] font-semibold">03. أوراق العمل</span>
                <h2 className="text-lg font-bold text-[#171A1D] group-hover:text-[#C8431F] transition-colors">
                  حل وتصحيح الدروس 26–35 وواجب 6
                </h2>
                <p className="text-sm text-[#525B63] leading-relaxed">
                  كل الأسئلة محلولة من الكتاب (ص 180–216) مع رصد 6 أخطاء وملاحظات دقيقة في أوراق العمل.
                </p>
              </button>
            </section>

            {/* Connecting Concept: Live Animated Plate Boundaries & Ring of Fire */}
            <PlateBoundariesExplorer />

            {/* Live Particle Physics: P vs S vs Surface Waves */}
            <WaveMotionSimulator />

            {/* Structured Quick-Comparison Tables */}
            <QuickComparisons />

            {/* Hazards (Tsunami/Liquefaction) & Saudi Harrat Atlas */}
            <HazardsAndSaudiAtlas />

            {/* Deep Semantic Summary Encyclopedia */}
            <SemanticSummary />

            {/* Applied Scenario Quiz */}
            <AppliedQuiz />
          </div>
        )}

        {view === 'volcanoes' && <VolcanoLab />}

        {view === 'earthquakes' && <EarthquakeLab />}

        {view === 'worksheets' && <WorksheetAuditPanel />}
      </main>

      <footer className="border-t border-[#DDE1D9] bg-white/60 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#525B63]">
          <span className="font-semibold text-[#171A1D]">فهم الأرض — البراكين والزلازل</span>
          <span>مطابق لكتاب علم الأرض والفضاء (ص 180–216) وأوراق العمل (الدروس 26–35 وواجب 6).</span>
        </div>
      </footer>
    </div>
  );
}
