import { useState } from 'react';

type TabKey = 'volcanoes' | 'magma' | 'scales' | 'faults';

const TABS: Array<{ id: TabKey; label: string }> = [
  { id: 'volcanoes', label: 'أنواع البراكين' },
  { id: 'magma', label: 'أنواع الصهارة والانصهار' },
  { id: 'scales', label: 'مقاييس الزلازل' },
  { id: 'faults', label: 'الفوالق والأعماق' },
];

export function QuickComparisons() {
  const [tab, setTab] = useState<TabKey>('volcanoes');

  return (
    <section className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#525B63]">
            جداول المقارنة السريعة · مراجعة مركّزة من كتاب علم الأرض والفضاء (ص 180–216)
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
            الفروقات الأساسية منظمة في جدول واحد لكل محور
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg w-fit">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id ? 'bg-white text-[#171A1D] shadow-sm' : 'text-[#525B63] hover:text-[#171A1D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'volcanoes' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#DDE1D9] text-xs text-[#525B63]">
                <th className="py-2.5 pe-3 font-semibold">النوع</th>
                <th className="py-2.5 px-3 font-semibold">الشكل والانحدار</th>
                <th className="py-2.5 px-3 font-semibold">نوع الصهارة / المواد</th>
                <th className="py-2.5 px-3 font-semibold">نمط الثوران</th>
                <th className="py-2.5 ps-3 font-semibold">أشهر مثال</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF1EC]">
              <tr>
                <td className="py-3 pe-3 font-bold text-[#C8431F] whitespace-nowrap">الدرعي</td>
                <td className="py-3 px-3 text-[#171A1D]">ضخم جداً، قليل الانحدار كالدرع</td>
                <td className="py-3 px-3 text-[#525B63]">بازلتية (<span dir="ltr" className="font-mono tabular-nums">&lt;50%</span> سيليكا) سائلة</td>
                <td className="py-3 px-3 text-[#171A1D]">هادئ وانسيابي لمسافات بعيدة</td>
                <td className="py-3 ps-3 text-[#525B63]">ماونا لوا (هاواي) · حليات اللابة بحرة رهط</td>
              </tr>
              <tr>
                <td className="py-3 pe-3 font-bold text-[#171A1D] whitespace-nowrap">المخروطي</td>
                <td className="py-3 px-3 text-[#171A1D]">الأصغر حجماً (<span dir="ltr" className="font-mono tabular-nums">≤500 m</span>)، جوانبه شديدة الانحدار</td>
                <td className="py-3 px-3 text-[#525B63]">مقذوفات صلبة وفتات لابة متراكم</td>
                <td className="py-3 px-3 text-[#171A1D]">انفجارات متوسطة قصيرة العمر</td>
                <td className="py-3 ps-3 text-[#525B63]">براكين حرة الشاقة (العيص)</td>
              </tr>
              <tr>
                <td className="py-3 pe-3 font-bold text-[#0E6B7B] whitespace-nowrap">المركّب (الطبقي)</td>
                <td className="py-3 px-3 text-[#171A1D]">شامخ متماثل، طبقات متعاقبة من لابة ورماد</td>
                <td className="py-3 px-3 text-[#525B63]">أنديزيتية إلى ريوليتية (<span dir="ltr" className="font-mono tabular-nums">&gt;50%</span>) لزجة</td>
                <td className="py-3 px-3 text-[#171A1D]">يتناوب بين الانفجاري العنيف والهادئ (الأخطر)</td>
                <td className="py-3 ps-3 text-[#525B63]">جبل سانت هيلينز · جبل القدر بحرة خيبر</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {tab === 'magma' && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#DDE1D9] text-xs text-[#525B63]">
                  <th className="py-2.5 pe-3 font-semibold">نوع الصهارة</th>
                  <th className="py-2.5 px-3 font-semibold">نسبة السيليكا (<span dir="ltr">SiO₂</span>)</th>
                  <th className="py-2.5 px-3 font-semibold">اللزوجة والغازات</th>
                  <th className="py-2.5 px-3 font-semibold">قوة الثوران</th>
                  <th className="py-2.5 ps-3 font-semibold">مكان التكوّن الشائع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1EC]">
                <tr>
                  <td className="py-3 pe-3 font-bold text-[#171A1D]">البازلتية</td>
                  <td className="py-3 px-3 font-mono tabular-nums text-[#0E6B7B]" dir="ltr">&lt; 50%</td>
                  <td className="py-3 px-3 text-[#525B63]">منخفضة اللزوجة · غازات قليلة تهرب بسهولة</td>
                  <td className="py-3 px-3 text-[#171A1D]">هادئ وانسيابي</td>
                  <td className="py-3 ps-3 text-[#525B63]">حيد منتصف المحيط والبقع الساخنة وحرّات المملكة</td>
                </tr>
                <tr>
                  <td className="py-3 pe-3 font-bold text-[#171A1D]">الأنديزيتية</td>
                  <td className="py-3 px-3 font-mono tabular-nums text-[#0E6B7B]" dir="ltr">50% – 60%</td>
                  <td className="py-3 px-3 text-[#525B63]">متوسطة اللزوجة · غازات متوسطة</td>
                  <td className="py-3 px-3 text-[#171A1D]">متوسط إلى عنيف</td>
                  <td className="py-3 ps-3 text-[#525B63]">نطاقات الطرح (حزام النار بالمحيط الهادئ)</td>
                </tr>
                <tr>
                  <td className="py-3 pe-3 font-bold text-[#C8431F]">الريوليتية</td>
                  <td className="py-3 px-3 font-mono tabular-nums text-[#C8431F]" dir="ltr">&gt; 60%</td>
                  <td className="py-3 px-3 text-[#525B63]">لزجة جداً · تحبس الغازات بضغط هائل</td>
                  <td className="py-3 px-3 text-[#C8431F] font-semibold">انفجاري عنيف ومدمّر</td>
                  <td className="py-3 ps-3 text-[#525B63]">القشرة القارية السميكة والبراكين الكالديرا</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#EFF1EC] text-xs">
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <strong className="text-[#171A1D] block mb-1">1. الحرارة وتكوّن الصهارة</strong>
              <span className="text-[#525B63]">ترتفع مع العمق وتنصهر المعادن تدريجياً (فالصخور لا تنصهر دفعة واحدة، وتتأثر بـ 5 عوامل أبرزها السيليكا).</span>
            </div>
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <strong className="text-[#171A1D] block mb-1">2. الضغط (الألبيت ص 189)</strong>
              <span className="text-[#525B63]">كلما زاد الضغط ارتفع الانصهار: الألبيت الجاف <span dir="ltr" className="font-mono">1100°C ← 1150°C (6 km) ← 1440°C (100 km)</span>.</span>
            </div>
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <strong className="text-[#171A1D] block mb-1">3. الماء والغازات الأربع</strong>
              <span className="text-[#525B63]"><strong>بخار الماء</strong> يخفض درجة الانصهار وترافقه غازات <span dir="ltr" className="font-mono">CO₂, SO₂, H₂S</span> التي ترفع ضغط الثوران.</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'scales' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#DDE1D9] text-xs text-[#525B63]">
                <th className="py-2.5 pe-3 font-semibold">المقياس</th>
                <th className="py-2.5 px-3 font-semibold">ماذا يقيس؟</th>
                <th className="py-2.5 px-3 font-semibold">الوحدة / الرموز</th>
                <th className="py-2.5 px-3 font-semibold">نوع القيمة</th>
                <th className="py-2.5 ps-3 font-semibold">ملاحظة امتحانية مهمة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF1EC]">
              <tr>
                <td className="py-3 pe-3 font-bold text-[#0E6B7B] whitespace-nowrap">ريختر</td>
                <td className="py-3 px-3 text-[#171A1D]">سعة أكبر موجة مسجّلة على السيزموجرام</td>
                <td className="py-3 px-3 font-mono tabular-nums text-[#525B63]" dir="ltr">1 – 10 (عددي)</td>
                <td className="py-3 px-3 text-[#171A1D]">قوة ثابتة للزلزال</td>
                <td className="py-3 ps-3 text-[#525B63]">لوغاريتمي: +1 درجة = ×10 سعة و≈ ×32 طاقة</td>
              </tr>
              <tr>
                <td className="py-3 pe-3 font-bold text-[#171A1D] whitespace-nowrap">العزم الزلزالي</td>
                <td className="py-3 px-3 text-[#171A1D]">الطاقة الكلية المنبعثة من انزلاق الفالق</td>
                <td className="py-3 px-3 font-mono tabular-nums text-[#525B63]" dir="ltr">Mw (عددي)</td>
                <td className="py-3 px-3 text-[#171A1D]">قوة ثابتة للزلزال</td>
                <td className="py-3 ps-3 text-[#525B63]">الأكثر دقة واستخداماً علمياً للزلازل الكبيرة</td>
              </tr>
              <tr>
                <td className="py-3 pe-3 font-bold text-[#C8431F] whitespace-nowrap">ميركالي المعدّل</td>
                <td className="py-3 px-3 text-[#171A1D]">شدة الاهتزاز وحجم الدمار المشاهد</td>
                <td className="py-3 px-3 font-mono text-[#525B63]" dir="ltr">I – XII (روماني)</td>
                <td className="py-3 px-3 text-[#C8431F] font-semibold">تتغير حسب الموقع</td>
                <td className="py-3 ps-3 text-[#525B63]">أعلى عند المركز السطحي وتقل بالابتعاد أو متانة المباني</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {tab === 'faults' && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right border-collapse min-w-[580px]">
              <thead>
                <tr className="border-b border-[#DDE1D9] text-xs text-[#525B63]">
                  <th className="py-2.5 pe-3 font-semibold">نوع الفالق</th>
                  <th className="py-2.5 px-3 font-semibold">الإجهاد المؤثر</th>
                  <th className="py-2.5 px-3 font-semibold">حركة الجدار المعلّق</th>
                  <th className="py-2.5 ps-3 font-semibold">الحدود الصفائحية المرتبطة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1EC]">
                <tr>
                  <td className="py-3 pe-3 font-bold text-[#0E6B7B]">فالق عادي</td>
                  <td className="py-3 px-3 text-[#171A1D]">شدّ (تباعد الصخور)</td>
                  <td className="py-3 px-3 text-[#525B63]">ينزلق <strong>للأسفل</strong></td>
                  <td className="py-3 ps-3 text-[#525B63]">الحدود المتباعدة (مثل البحر الأحمر)</td>
                </tr>
                <tr>
                  <td className="py-3 pe-3 font-bold text-[#C8431F]">فالق عكسي</td>
                  <td className="py-3 px-3 text-[#171A1D]">ضغط (تقارب الصخور)</td>
                  <td className="py-3 px-3 text-[#525B63]">يصعد <strong>للأعلى</strong></td>
                  <td className="py-3 ps-3 text-[#525B63]">الحدود المتقاربة ومناطق الطرح</td>
                </tr>
                <tr>
                  <td className="py-3 pe-3 font-bold text-[#171A1D]">فالق جانبي</td>
                  <td className="py-3 px-3 text-[#171A1D]">قصّ (انزلاق أفقي)</td>
                  <td className="py-3 px-3 text-[#525B63]">يتحرك <strong>أفقياً</strong> بمحاذاة الكسر</td>
                  <td className="py-3 ps-3 text-[#525B63]">الحدود التحويلية (مثل صدع سان أندرياس / الأناضول)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#EFF1EC] text-xs">
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <strong className="text-[#171A1D] block mb-1">زلازل ضحلة (<span dir="ltr" className="font-mono tabular-nums">&lt; 70 km</span>)</strong>
              <span className="text-[#525B63]">قريبة من السطح؛ وغالباً الأشد تأثيراً على المدن (عند الحيد والصدوع التحويلية).</span>
            </div>
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <strong className="text-[#171A1D] block mb-1">زلازل متوسطة (<span dir="ltr" className="font-mono tabular-nums">70 – 300 km</span>)</strong>
              <span className="text-[#525B63]">تتشكل غالباً في الجزء الأوسط من الصفيحة المحيطية الغاطسة.</span>
            </div>
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <strong className="text-[#171A1D] block mb-1">زلازل عميقة (<span dir="ltr" className="font-mono tabular-nums">&gt; 300 km</span>)</strong>
              <span className="text-[#525B63]">نادرة ومحصورة في مناطق الطرح العميقة حول المحيط الهادئ.</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
