const SAUDI_FIELDS = [
  {
    name: 'حرة رهط',
    location: 'المدينة المنورة',
    feature: 'أكبر حرة بركانية في المملكة؛ تضم «حليات اللابة» الدرعي وثار تاريخياً عام 654 هـ.',
    type: 'درعي / طفح بازلتي',
  },
  {
    name: 'حرة عويرض (جبل عناز)',
    location: 'تبوك / العلا',
    feature: 'تضم «جبل عناز» البركان الدرعي الشهير ضمن حزام الطفوح البازلتية غرب الصفيحة العربية (ص 184 و187).',
    type: 'بركان درعي بازلتي',
  },
  {
    name: 'حرة خيبر',
    location: 'شمال المدينة المنورة',
    feature: 'تضم «جبل القدر» (بركان مركّب/طبقي) و«جبل أبيض» الريوليتي.',
    type: 'مركّب وقباب ريوليتية',
  },
  {
    name: 'حرة الشاقة (لونيير)',
    location: 'قرب العيص',
    feature: 'معروفة بكثرة المخاريط البركانية ونشاطها الزلزالي البركاني عام 1430 هـ.',
    type: 'مخروطي وبازلتي',
  },
  {
    name: 'حرة كشب',
    location: 'شرق جدة / شمال الطائف',
    feature: 'تشتهر بـ«فوهة الوعبة» العملاقة الناتجة عن انفجار بخار الماء الجوفي والبازلت.',
    type: 'فوهة انفجارية (مار)',
  },
  {
    name: 'جبل حرة شامة',
    location: 'جنوب جدة',
    feature: 'مثال واضح في الكتاب (ص 191) على الصخور النارية الريوليتية القريبة من حزام البحر الأحمر.',
    type: 'صخور ريوليتية وحرّات',
  },
  {
    name: 'فوهة الهتيمة',
    location: 'طابة · جنوب حائل',
    feature: 'فوهة انفجارية دائرية (ص 186) تتجمع في قاعها الأملاح عند تبخر المياه المتجمعة.',
    type: 'فوهة كالديرا / تبخر أملاح',
  },
];

const FORECAST_METHODS = [
  {
    idx: '01',
    title: 'التاريخ الزلزالي وخرائط الخطر',
    detail: 'خريطة الخطر للجزيرة العربية (ص 214) تُظهر ازدياد الخطر شمال وشمال شرق شبه الجزيرة العربية، كما في تركيا وإيران واليابان.',
  },
  {
    idx: '02',
    title: 'معدلات التكرار (Recurrence Rate)',
    detail: 'شهد صدع سان أندرياس زلزالاً (~6) كل 22 سنة بين 1857 و1966؛ فتوقّع العلماء عام 1987 احتمالاً 90% وتحقق الزلزال فعلاً في سبتمبر 2004م.',
  },
  {
    idx: '03',
    title: 'الفجوات الزلزالية (Seismic Gaps)',
    detail: 'أجزاء من صدع نشط لم تشهد زلزالاً منذ مدة طويلة؛ أخطرها فجوة شمال تركيا قرب إسطنبول (18 مليون نسمة) بين زلزالي 1912 و1999.',
  },
  {
    idx: '04',
    title: 'الحفر العميق و GPS لقياس الجهد',
    detail: 'حفر بئر بعمق 2.3 km واستخدام أقمار GPS لقياس تراكم الجهد وتشوه القشرة على صدعي سان أندرياس وهاي وارد قرب سان فرانسيسكو.',
  },
];

export function HazardsAndSaudiAtlas() {
  return (
    <div className="space-y-8">
      {/* Section 1: Earthquake Hazards, Building Resonance, Soil, & Forecasting (Lesson 6-5, pp. 210-216) */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#0E6B7B]">
                درس 6-5 · ص 210–216 · المخاطر الهندسية والتربة وأحداث حقيقية
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
                لماذا تنهار بعض المباني وتغرق السواحل بعد الزلزال؟
              </h2>
              <p className="text-sm text-[#525B63] leading-relaxed">
                يعتمد الضرر على نوع البناء (الخرسانة الهشة مقابل الخشب المرن)، وارتفاع الطوابق، ونوع التربة السطحية، لا على قوة الزلزال وحدها.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2] space-y-1">
                <h3 className="font-bold text-[#171A1D] text-sm">التسونامي وأثره على المياه (ص 213)</h3>
                <p className="text-[#525B63] leading-relaxed">
                  بالمحيط المفتوح: <span dir="ltr" className="font-mono tabular-nums">&lt;1 m</span> بسرعة <span dir="ltr" className="font-mono tabular-nums">500–800 km/h</span>؛ وعند الشاطئ يتجاوز <span dir="ltr" className="font-mono tabular-nums">30 m</span>. في <strong>اليابان 2011</strong> (<span dir="ltr" className="font-mono tabular-nums">8.9</span>، موجة <span dir="ltr" className="font-mono tabular-nums">10 m</span>، أكثر من 20 ألف وفاة) لوّث المياه وجفّف الآبار.
                </p>
              </div>
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2] space-y-1">
                <h3 className="font-bold text-[#171A1D] text-sm">تسييل التربة وتضخم الرواسب</h3>
                <p className="text-[#525B63] leading-relaxed">
                  تفقد الرمال المشبعة بالماء تماسكها وتبتلع الأساسات؛ كما <strong>تتضخم</strong> الموجات بالرواسب المفككة وتخفت بالصخور الصلبة كالجرانيت.
                </p>
              </div>
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2] space-y-1">
                <h3 className="font-bold text-[#171A1D] text-sm">رنين المباني (5–15 طابقاً) وتراص الألواح</h3>
                <p className="text-[#525B63] leading-relaxed">
                  المباني متوسطة الارتفاع (5–15 طابقاً) يطابق ترددها الأمواج فتتضرر أكثر، وتنهار الخرسانة غير المدعومة كألواح (تراص الألواح).
                </p>
              </div>
              <div className="bg-[#FBECE8]/70 rounded-lg p-3.5 border border-[#EBC0B4] space-y-1">
                <h3 className="font-bold text-[#962D12] text-sm">زلزال هايتي 2010 وتركيا 2023</h3>
                <p className="text-[#171A1D] leading-relaxed">
                  زلزال <strong>تركيا 6/2/2023</strong> (<span dir="ltr" className="font-mono tabular-nums">7.8</span> على صدع الأناضول، أكثر من 55 ألف وفاة) وصل أثره لسوريا والعراق والأردن ولبنان ومصر.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F6F7F4] border-t lg:border-t-0 lg:border-r border-[#DDE1D9] flex flex-col justify-center p-4">
            <div className="rounded-lg overflow-hidden border border-[#E5E8E2] bg-[#F6F7F4]">
              <img
                src="/src/assets/images/tsunami_liquefaction_scene_1797713837495.jpg"
                alt="مقطع علمي يوضح تولّد موجة تسونامي فوق صدع بحري وتسييل التربة الرملية تحت مبنى ساحلي"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover mix-blend-multiply"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#525B63] pt-2.5 px-1 gap-4">
              <span>يسار: صدع قاع البحر يولّد موجة التسونامي العالية.</span>
              <span>يمين: تسييل الرمل المشبع بالماء يميل المبنى.</span>
            </div>
          </div>
        </div>

        {/* Dedicated 4-Method Earthquake Forecasting Bar (pp. 214-216) */}
        <div className="border-t border-[#DDE1D9] p-5 sm:p-6 bg-[#FAFBF9] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <h3 className="text-lg font-bold text-[#171A1D]">
              كيف يحاول العلماء توقّع الزلازل وتقليل مخاطرها؟ (4 طرائق في الكتاب ص 214–216)
            </h3>
            <span className="text-xs text-[#0E6B7B] font-semibold">
              التاريخ · التكرار · الفجوات · القياس العميق
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {FORECAST_METHODS.map((fm) => (
              <div key={fm.idx} className="bg-white border border-[#E5E8E2] rounded-lg p-3.5 space-y-1">
                <div className="font-bold text-[#171A1D]">
                  <span className="font-mono text-[#C8431F] me-1">{fm.idx}.</span>
                  {fm.title}
                </div>
                <p className="text-[#525B63] leading-relaxed">{fm.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Saudi Arabian Volcanic Fields & Calderas */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-medium text-[#C8431F]">
              أطلس المملكة · ص 184–191 · حزام طفوح البازلت العربية (180,000 km²) منذ انفتاح البحر الأحمر قبل 25 مليون سنة
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
              أشهر البراكين والحرّات البركانية في المملكة العربية السعودية
            </h2>
            <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed">
              يمتد حزام الطفوح البازلتية من اليمن جنوباً عبر غرب المملكة إلى الأردن وسوريا شمالاً بمساحة <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">180,000 km²</span>، ويضم براكين درعية ومخروطية ومركّبة وفوهات انفجارية.
            </p>
          </div>

          <div className="rounded-lg overflow-hidden border border-[#E5E8E2] bg-[#F6F7F4]">
            <img
              src="/src/assets/images/saudi_harrat_caldera_1797713836917.jpg"
              alt="مشهد جيولوجي يمثل الحرّات البازلتية في المملكة العربية السعودية مع مخروط بركاني وفوهة كالديرا"
              referrerPolicy="no-referrer"
              className="w-full h-[220px] sm:h-[290px] object-cover object-center mix-blend-multiply"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {SAUDI_FIELDS.map((field) => (
              <div
                key={field.name}
                className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-4 space-y-1.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-bold text-[#171A1D]">{field.name}</h3>
                  <span className="text-xs text-[#C8431F] font-semibold">{field.location}</span>
                </div>
                <p className="text-xs text-[#525B63] leading-relaxed">{field.feature}</p>
                <p className="text-[11px] font-medium text-[#0E6B7B] pt-1">
                  التصنيف: {field.type}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
