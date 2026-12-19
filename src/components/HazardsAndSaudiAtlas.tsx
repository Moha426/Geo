const SAUDI_FIELDS = [
  {
    name: 'حرة رهط',
    location: 'المدينة المنورة',
    feature: 'أكبر حرة بركانية في المملكة؛ تضم «حليات اللابة» وثار تاريخياً عام 654 هـ.',
    type: 'درعي / طفح بازلتي',
  },
  {
    name: 'حرة خيبر',
    location: 'شمال المدينة المنورة',
    feature: 'تضم «جبل القدر» (بركان طبقي/مركّب بارز) و«جبل أبيض» الريوليتي.',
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
    feature: 'تشتهر بـ«فوهة الوعبة» العملاقة الناتجة عن انفجار بخار الماء الجوفي.',
    type: 'فوهة انفجارية (مار)',
  },
  {
    name: 'حرة شامة',
    location: 'جنوب جدة',
    feature: 'من الحرّات الساحلية القريبة من البحر الأحمر ذات الطفوح البازلتية.',
    type: 'طفوح بازلتية',
  },
  {
    name: 'فوهة الهتيمة',
    location: 'طابة · جنوب حائل',
    feature: 'فوهة انفجارية دائرية واسعة تكوّنت بتفاعل الصهارة مع المياه الجوفية.',
    type: 'فوهة دائرية (توف)',
  },
];

export function HazardsAndSaudiAtlas() {
  return (
    <div className="space-y-8">
      {/* Section 1: Earthquake Hazards (Lesson 6-5) */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#0E6B7B]">
                درس 6-5 · ص 210–214 · المخاطر الزلزالية والتوقع
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
                لماذا تنهار بعض المدن وتغرق السواحل بعد الزلزال؟
              </h2>
              <p className="text-sm text-[#525B63] leading-relaxed">
                الزلزال وحده لا يدمّر دائماً، بل ما يُحدثه في التربة والمياه والمباني غير المصممة لمقاومته.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2] space-y-1">
                <h3 className="font-bold text-[#171A1D] text-sm">التسونامي (موجات البحر)</h3>
                <p className="text-[#525B63] leading-relaxed">
                  في المياه العميقة: ارتفاع <span dir="ltr" className="font-mono tabular-nums">&lt;1 m</span> وسرعة <span dir="ltr" className="font-mono tabular-nums">500–800 km/h</span>. عند الشاطئ تتباطأ وترتفع لتتجاوز <span dir="ltr" className="font-mono tabular-nums">30 m</span>.
                </p>
              </div>
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2] space-y-1">
                <h3 className="font-bold text-[#171A1D] text-sm">تسييل التربة</h3>
                <p className="text-[#525B63] leading-relaxed">
                  تفقد التربة الرملية المشبعة بالماء تماسكها وتتحول كسائل رطب، فتميل المباني وتتشقق الطرق.
                </p>
              </div>
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2] space-y-1">
                <h3 className="font-bold text-[#171A1D] text-sm">تراصّ الألواح (البانكيك)</h3>
                <p className="text-[#525B63] leading-relaxed">
                  عند انهيار الطابق الأرضي الضعيف (الطابق الرخو) تنهار الطوابق العليا فوق بعضها كالألواح.
                </p>
              </div>
              <div className="bg-[#E8F3F5] rounded-lg p-3.5 border border-[#CFE2E6] space-y-1">
                <h3 className="font-bold text-[#0E6B7B] text-sm">الفجوات الزلزالية</h3>
                <p className="text-[#171A1D] leading-relaxed">
                  أجزاء من صدع نشط لم تشهد زلازل منذ مدة طويلة فيتراكم فيها الإجهاد؛ مثل فجوة صدع شمال الأناضول قرب إسطنبول.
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
      </section>

      {/* Section 2: Saudi Arabian Volcanic Fields & Calderas */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-[#C8431F]">
              أطلس المملكة · ص 184–191 · الحرّات البازلتية والفوهات البركانية
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
              أشهر البراكين والحرّات البركانية في المملكة العربية السعودية
            </h2>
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
