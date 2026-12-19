import { useState } from 'react';
import { calculatePlateSpeedCmPerYear } from '../utils/earthScience';

interface HawaiiChainNode {
  id: string;
  name: string;
  age: string;
  status: string;
  note: string;
}

const HAWAII_EMPEROR_CHAIN: HawaiiChainNode[] = [
  {
    id: 'meiji',
    name: 'جبل ميجي البحري',
    age: '80 مليون سنة',
    status: 'خامد تحت البحر',
    note: 'أقدم براكين سلسلة هاواي – الإمبراطور؛ غاص وتآكل مع ابتعاده شمال غرب المحيط الهادئ.',
  },
  {
    id: 'daikakuji',
    name: 'منعطف ديكاكوجي',
    age: '43 مليون سنة',
    status: 'نقطة التحوّل التاريخي',
    note: 'انحناء السلسلة بوضوح عنده يثبت أن صفيحة المحيط الهادئ غيّرت اتجاه حركتها قبل 43 مليون سنة.',
  },
  {
    id: 'kauai',
    name: 'جزيرة كاواي',
    age: '5.1 مليون سنة',
    status: 'خامدة وتعرّت',
    note: 'ابتعدت عن البقعة الساخنة فتوقفت تغذيتها بالصهارة وتكوّنت بها الأخاديد والتعرية.',
  },
  {
    id: 'oahu-maui',
    name: 'أواهو · مولوكي · ماوي',
    age: '3.7 – 1.3 مليون سنة',
    status: 'متدرجة نحو الأحدث',
    note: 'كل جزيرة باتجاه الجنوب الشرقي أصغر عمراً لأن الصفيحة تمرّ تباعاً فوق العمود الساخن الثابت.',
  },
  {
    id: 'kilauea',
    name: 'هاواي الكبرى (كيلاوي)',
    age: 'أقل من 0.5 مليون سنة',
    status: 'الأكثر نشاطاً حالياً',
    note: 'تقع مباشرة فوق البقعة الساخنة؛ تبلغ حرارة لابتها المتحركة 1170°C وفيها مرصد هاواي البركاني.',
  },
  {
    id: 'loihi',
    name: 'بركان لوهي (كاماهواكانالوا)',
    age: 'يتشكّل الآن',
    status: 'وليد تحت سطح البحر',
    note: 'يبني نفسه الآن جنوب شرق جزيرة هاواي الكبرى وسيصعد فوق سطح البحر مستقبلاً.',
  },
];

const HISTORICAL_ERUPTIONS = [
  {
    year: '4845 ق.م',
    name: 'جبل مازاما (أوريجون)',
    impact: 'انهار مكوناً فوهة كالديرا بعرض 9 km تحوّلت إلى «بحيرة الفوهة».',
  },
  {
    year: '1630 ق.م',
    name: 'سانتوريني (اليونان)',
    impact: 'ثوران مدمر أحدث تسونامي بارتفاع 200 m وأنهى الحضارة المينوسية في جزيرة كريت.',
  },
  {
    year: '79 م',
    name: 'جبل فيزوف (إيطاليا)',
    impact: 'دفن مدينتي بومبي وهيركولانيوم تحت الرماد والفتات البركاني.',
  },
  {
    year: '1883 م',
    name: 'كراكاتوا (إندونيسيا)',
    impact: 'دمّر ثلثي الجزيرة وأطلق موجات تسونامي أودت بحياة أكثر من 36,000 إنسان.',
  },
  {
    year: '1902 م',
    name: 'جبل بيلي (مارتينيك)',
    impact: 'تدفق فتات بركاني فائق الحرارة (أكثر من 700°C وسرعة 200 km/h) محا بلدة سانت بيير بدقائق.',
  },
  {
    year: '1912 م',
    name: 'جبل كتامي (ألاسكا)',
    impact: 'ثوران انفجاري ضخم كان أقوى من ثوران جبل سانت هيلين بـ 10 مرات.',
  },
  {
    year: '1980 م',
    name: 'سانت هيلين (واشنطن)',
    impact: 'لابة شديدة اللزوجة بطيئة الحركة، أدى ثورانها إلى 57 وفاة معظمها باستنشاق الرماد.',
  },
  {
    year: '1991 م',
    name: 'بيناتوبو (الفلبين)',
    impact: 'قذف 10 km³ رماداً لارتفاع 40 km، وبقيت قطيرات حمض الكبريتيك بالستراتوسفير سنتين فخفضت حرارة الأرض 0.5°C.',
  },
];

const MONITORING_METHODS = [
  {
    idx: '01',
    title: 'جمع عينات اللابة المتحركة',
    detail: 'يرتدي العلماء ملابس عازلة ويجمعون اللابة (1170°C) بأوعية مقاومة ثم يبرّدونها سريعاً بالماء لمنع تفاعلها مع الهواء.',
  },
  {
    idx: '02',
    title: 'رصد الزلازل بالسيزمومتر',
    detail: 'حركة الصهارة وتشقق الصخور قبل الثوران تصنع أسراب هزّات متسارعة تنذر بقرب خروج اللابة.',
  },
  {
    idx: '03',
    title: 'قياس غازات SO₂ و CO₂',
    detail: 'تغيّر نسبة ثاني أكسيد الكبريت وثاني أكسيد الكربون يكشف صعود صهارة جديدة نحو السطح.',
  },
  {
    idx: '04',
    title: 'عداد المسافة الإلكترونية (الميلان)',
    detail: 'يرصد انتفاخ أو انخفاض وميلان سطح الجبل بالملليمتر نتيجة امتلاء حجرة الصهارة تحت القمة.',
  },
];

export function VolcanoDeepDive() {
  const [selectedIslandId, setSelectedIslandId] = useState<string>('kilauea');
  const [plateDistKm, setPlateDistKm] = useState<number>(500);
  const [plateAgeMa, setPlateAgeMa] = useState<number>(4.7);
  const [albiteWet, setAlbiteWet] = useState<boolean>(false);

  const selectedIsland =
    HAWAII_EMPEROR_CHAIN.find((n) => n.id === selectedIslandId) ?? HAWAII_EMPEROR_CHAIN[4];
  const plateSpeed = calculatePlateSpeedCmPerYear(plateDistKm, plateAgeMa);

  return (
    <div className="space-y-8">
      {/* Section 1: Albite Melting Physics, 5 Magma Factors, 4 Gases, & Tephra Size/Pyroclastic Speed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Albite Pressure vs Water Lab */}
        <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#C8431F]">
                درس 6-2 · ص 189–190 · كيف تنصهر الصخور تحت الضغط؟
              </p>
              <h3 className="text-lg font-bold text-[#171A1D]">
                مختبر انصهار معدن الألبيت والغازات الأربع
              </h3>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg">
              <button
                type="button"
                onClick={() => setAlbiteWet(false)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  !albiteWet ? 'bg-white text-[#171A1D] shadow-sm' : 'text-[#525B63]'
                }`}
              >
                ظروف جافة
              </button>
              <button
                type="button"
                onClick={() => setAlbiteWet(true)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  albiteWet ? 'bg-white text-[#0E6B7B] shadow-sm' : 'text-[#525B63]'
                }`}
              >
                بوجود الماء
              </button>
            </div>
          </div>

          {/* 3 Depth Checkpoints from Textbook p. 189 */}
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { depthLabel: 'السطح', km: '0 km', dry: '1100°C', wet: '1100°C' },
              { depthLabel: 'عمق', km: '6 km', dry: '1150°C', wet: '940°C' },
              { depthLabel: 'عمق', km: '100 km', dry: '1440°C', wet: '810°C' },
            ].map((row) => (
              <div
                key={row.km}
                className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3 space-y-1"
              >
                <span className="text-xs text-[#525B63] block">
                  {row.depthLabel} (<span dir="ltr" className="font-mono tabular-nums">{row.km}</span>)
                </span>
                <span
                  dir="ltr"
                  className={`text-lg font-mono font-bold tabular-nums inline-block ${
                    albiteWet ? 'text-[#0E6B7B]' : 'text-[#C8431F]'
                  }`}
                >
                  {albiteWet ? row.wet : row.dry}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed">
            {albiteWet ? (
              <>
                <strong className="text-[#0E6B7B]">تأثير الماء (مناطق الطرح):</strong> يخفض الماء درجة انصهار المعدن كما يخفض الملح درجة تجمد الجليد؛ لذا تنصهر الصفيحة الغاطسة الرطبة رغم الضغط!
              </>
            ) : (
              <>
                <strong className="text-[#C8431F]">تأثير الضغط (ص 189):</strong> في الصخور الجافة يرتفع انصهار الألبيت من <span dir="ltr" className="font-mono tabular-nums">1100°C</span> على السطح إلى <span dir="ltr" className="font-mono tabular-nums">1150°C</span> عند <span dir="ltr" className="font-mono tabular-nums">6 km</span> و<span dir="ltr" className="font-mono tabular-nums">1440°C</span> عند <span dir="ltr" className="font-mono tabular-nums">100 km</span>.
              </>
            )}
          </p>

          <div className="pt-3 border-t border-[#EFF1EC] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <strong className="text-[#171A1D] block">العوامل الـ 5 المتحكمة بمكوّنات الصهارة:</strong>
              <p className="text-[#525B63] leading-relaxed">
                1) تفاعل الصهارة مع القشرة العلوية · 2) درجة الحرارة · 3) الضغط · 4) الغازات الذائبة · <strong>5) نسبة السيليكا (الأكثر تأثيراً)</strong>.
              </p>
            </div>
            <div className="space-y-1">
              <strong className="text-[#171A1D] block">الغازات البركانية الأربع الرئيسة:</strong>
              <p className="text-[#525B63] leading-relaxed">
                <strong>بخار الماء</strong> (الأهم لأنه يحدد أين تتكون الصهارة)، و<span dir="ltr" className="font-mono">CO₂</span>، و<span dir="ltr" className="font-mono">SO₂</span>، و<span dir="ltr" className="font-mono">H₂S</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Tephra Size Classification & Pyroclastic Flow Speed + Etna vs St Helens */}
        <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#525B63]">
              درس 6-2 · ص 189 و193–194 · المقذوفات الصلبة وتدفق الفتات
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">
              مقارنة اللابة السريعة vs البطيئة وتصنيف المقذوفات (Tephra)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3.5 space-y-1">
              <strong className="text-[#0E6B7B] block">
                الرماد البركاني (أقل من <span dir="ltr" className="font-mono inline-block">2 mm</span>)
              </strong>
              <p className="text-[#525B63] leading-relaxed">
                حبيبات صغيرة جدّاً تبقى عالقة بالجو وتُتلف محركات الطائرات وتغيّر الطقس والمناخ.
              </p>
            </div>
            <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3.5 space-y-1">
              <strong className="text-[#C8431F] block">
                الكتل والقنابل البركانية (أكبر من <span dir="ltr" className="font-mono inline-block">2 mm</span>)
              </strong>
              <p className="text-[#525B63] leading-relaxed">
                من حجم الحصى والمتر حتى قطع ضخمة بحجم سيارة تسقط قرب الفوهة.
              </p>
            </div>
          </div>

          <div className="bg-[#FBECE8]/60 border border-[#EBC0B4] rounded-lg p-3.5 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-[#962D12]">تدفق الفتات البركاني (Pyroclastic Flow)</strong>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-[#C8431F]">
                200 km/h · &gt; 700°C
              </span>
            </div>
            <p className="text-[#171A1D] leading-relaxed">
              غازات متوهجة ورماد وفتات تنحدر أسرع من السيارات؛ مسحت بلدة سانت بيير في ثوران <strong>بيلي (1902م)</strong> وظهر بقوة في <strong>مايون بالمكسيك (2000م)</strong>.
            </p>
          </div>

          <div className="pt-2 border-t border-[#EFF1EC] text-xs text-[#525B63] leading-relaxed">
            <strong className="text-[#171A1D]">مقارنة السيليكا الميدانية:</strong> لابة <strong>جبل إتنا</strong> (إيطاليا) منخفضة اللزوجة تنساب بسرعة وتهدد الطرق، بينما لابة <strong>سانت هيلين</strong> شديدة اللزوجة بطيئة تتصلب وتنفجر، وبركان <strong>تامبورا</strong> (إندونيسيا) أنديزيتي شهير أثّر في البيئة العالمية.
          </div>
        </div>
      </section>

      {/* Section 2: Hawaii-Emperor Hotspot Chain & Plate Speed Calculator (pp. 183 & 188) */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-[#0E6B7B]">
              درس 6-1 · ص 183 و مسألة 7 ص 188 · البقعة الساخنة كبوصلة وساعة جيولوجية
            </p>
            <h3 className="text-xl font-bold text-[#171A1D]">
              سلسلة هاواي – الإمبراطور: كيف كشفت اتجاه وسرعة صفيحة المحيط الهادئ؟
            </h3>
          </div>
          <span className="text-xs text-[#525B63]">اختر أي جزيرة أو جبل بحري لتتبّع عمرها</span>
        </div>

        {/* Interactive Timeline Nodes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {HAWAII_EMPEROR_CHAIN.map((node, index) => {
            const active = node.id === selectedIslandId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedIslandId(node.id)}
                className={`text-right p-3 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                  active
                    ? 'bg-[#E8F3F5] border-[#0E6B7B] text-[#171A1D]'
                    : 'bg-[#FAFBF9] border-[#E5E8E2] text-[#525B63] hover:border-[#0E6B7B]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span>0{index + 1}</span>
                  <span className={active ? 'text-[#0E6B7B] font-bold' : ''}>{node.age}</span>
                </div>
                <div className="font-bold text-xs text-[#171A1D]">{node.name}</div>
                <div className="text-[11px] text-[#525B63]">{node.status}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#EFF1EC] items-center">
          <div className="lg:col-span-6 space-y-1.5">
            <h4 className="font-bold text-[#171A1D]">
              {selectedIsland.name} · <span className="text-[#0E6B7B]">{selectedIsland.age}</span>
            </h4>
            <p className="text-sm text-[#525B63] leading-relaxed">{selectedIsland.note}</p>
          </div>

          {/* Interactive Plate Speed Calculator from Question 7 p. 188 */}
          <div className="lg:col-span-6 bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <strong className="text-xs text-[#171A1D]">حاسبة سرعة حركة الصفيحة (مسألة ص 188)</strong>
              <span
                dir="ltr"
                className="font-mono tabular-nums font-bold text-sm text-[#C8431F]"
                data-testid="plate-speed-output"
              >
                {plateSpeed} cm/سنة
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="plate-dist-slider" className="flex justify-between text-[#525B63] mb-1">
                  <span>المسافة بين البركانين</span>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">{plateDistKm} km</span>
                </label>
                <input
                  id="plate-dist-slider"
                  type="range"
                  min={100}
                  max={1200}
                  step={20}
                  value={plateDistKm}
                  onChange={(e) => setPlateDistKm(Number(e.target.value))}
                  className="atlas-slider slider-seismic"
                />
              </div>
              <div>
                <label htmlFor="plate-age-slider" className="flex justify-between text-[#525B63] mb-1">
                  <span>فارق العمر بينهما</span>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">{plateAgeMa} مليون سنة</span>
                </label>
                <input
                  id="plate-age-slider"
                  type="range"
                  min={1}
                  max={12}
                  step={0.1}
                  value={plateAgeMa}
                  onChange={(e) => setPlateAgeMa(Number(e.target.value))}
                  className="atlas-slider"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#525B63]">
              مثال الكتاب: إذا تحرك بركان مسافة <span dir="ltr" className="font-mono tabular-nums">500 km</span> خلال <span dir="ltr" className="font-mono tabular-nums">4.7</span> مليون سنة ⇐ السرعة <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">10.6 cm/سنة</span>.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Historical Eruptions & Climate Cooling + Hawaii Observatory (pp. 182-183 & 195) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#525B63]">
              شريط الأحداث التاريخية · ص 182–183 و193 · أثر البراكين في الحضارات والمناخ
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">
              أبرز الثورانات التاريخية في الكتاب وكيف برّد «بيناتوبو» حرارة الأرض
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {HISTORICAL_ERUPTIONS.map((item) => (
              <div
                key={item.year + item.name}
                className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3 space-y-1"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <strong className="text-[#171A1D]">{item.name}</strong>
                  <span className="font-mono tabular-nums text-[#C8431F] font-semibold shrink-0">{item.year}</span>
                </div>
                <p className="text-[#525B63] leading-relaxed">{item.impact}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#0E6B7B]">
                علم الأرض والتقنية · ص 195 · الوقاية من خطر البراكين
              </p>
              <h3 className="text-lg font-bold text-[#171A1D]">
                مرصد هاواي البركاني: كيف يراقب العلماء بركان كيلاوي؟
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              {MONITORING_METHODS.map((m) => (
                <div key={m.idx} className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3 space-y-0.5">
                  <div className="font-bold text-[#171A1D]">
                    <span className="font-mono text-[#0E6B7B] me-1.5">{m.idx}.</span>
                    {m.title}
                  </div>
                  <p className="text-[#525B63] leading-relaxed">{m.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#EFF1EC] text-xs text-[#525B63] space-y-1">
            <p>
              <strong className="text-[#171A1D]">تجربة الكالديرا (ص 186):</strong> نفخ بالون تحت طبقة رمل ثم تفريغه يحاكي فراغ حجرة الصهارة وانهيار القمة.
            </p>
            <p>
              <strong className="text-[#171A1D]">مهنة عالم البراكين (ص 187):</strong> يدرس التركيب الكيميائي والزلازل والغازات لحماية السكان.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
