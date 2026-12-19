import { useMemo, useState } from 'react';
import {
  computeDistanceTimeCurvePoint,
  computeOriginTime,
  parseStationLag,
} from '../utils/earthScience';

type DeformationStage = 'friction' | 'elastic' | 'plastic' | 'rupture';

const DEFORMATION_STAGES: Array<{
  id: DeformationStage;
  title: string;
  desc: string;
  bendPercent: number;
}> = [
  {
    id: 'friction',
    title: '1. الاحتكاك الخشن',
    desc: 'تتماسك الكتلتان الصخريتان بخشونة سطح الصدع (مثل كتلتين خشبيتين بورق صنفرة ص 196) وتمنعان الانزلاق مؤقتاً.',
    bendPercent: 18,
  },
  {
    id: 'elastic',
    title: '2. التشوّه المرن',
    desc: 'ينثني الصخر تحت الإجهاد ويخزّن طاقة كامنة؛ ولو أُزيل الإجهاد الآن لارتدّ الصخر إلى شكله الأصلي.',
    bendPercent: 52,
  },
  {
    id: 'plastic',
    title: '3. التشوّه اللدن',
    desc: 'عندما يتجاوز الإجهاد «حدّ المرونة»، يتشوه الصخر بصورة دائمة دون أن يرتد إذا زالت القوة.',
    bendPercent: 84,
  },
  {
    id: 'rupture',
    title: '4. الانكسار والزلزال',
    desc: 'ينكسر الصخر فجأة عند نقطة الضعف فتتحرر الطاقة المخزنة على شكل أمواج زلزالية وتعود الحافتان لوضع مستقر.',
    bendPercent: 100,
  },
];

const SAUDI_STATIONS = [
  { code: 'BISH', name: 'بيشة', pTime: '08:39:02', sTime: '08:44:02', note: 'الأبعد عن المركز السطحي (أكبر فارق زمني)' },
  { code: 'UQSK', name: 'عقلة الصقور', pTime: '08:35:22', sTime: '08:37:57', note: 'الأقرب للمركز السطحي (أصغر فارق زمني)' },
  { code: 'AFIF', name: 'عفيف', pTime: '08:35:38', sTime: '08:38:17', note: 'قريبة نسبياً وتُغلق مثلث التثليث' },
];

const EARTH_DENSITIES = [
  { layer: 'القشرة الأرضية', density: '2.7 – 3.3 g/cm³', state: 'صلبة', composition: 'صخور جرانيتية (قارية) وبازلتية (محيطية)' },
  { layer: 'الستار (الوشاح العلوي)', density: '3.4 – 5.5 g/cm³', state: 'صلب لدن', composition: 'صخر البيرودوتيت الغني بمعدن الأوليفين' },
  { layer: 'اللب الخارجي', density: '10.0 – 12.0 g/cm³', state: 'سائل (مصهور)', composition: 'مصهور الحديد والنيكل (يوقف أمواج S)' },
  { layer: 'اللب الداخلي', density: '12.0 – 13.0 g/cm³', state: 'صلب بالضغط', composition: 'حديد ونيكل متبلور تحت ضغط هائل' },
];

export function EarthquakeDeepDive() {
  const [curveDistanceKm, setCurveDistanceKm] = useState<number>(4350);
  const [stage, setStage] = useState<DeformationStage>('elastic');

  const curvePoint = useMemo(() => computeDistanceTimeCurvePoint(curveDistanceKm), [curveDistanceKm]);
  const originTimeStr = useMemo(() => computeOriginTime(10, 0, curvePoint.pMinutes), [curvePoint.pMinutes]);
  const currentStage = DEFORMATION_STAGES.find((s) => s.id === stage) ?? DEFORMATION_STAGES[1];

  // Build smooth SVG polyline coordinates for P & S travel curves (0..5000 km -> X 45..450, 0..18 min -> Y 210..20)
  const curvePolylines = useMemo(() => {
    const pPts: string[] = [];
    const sPts: string[] = [];
    for (let d = 0; d <= 5000; d += 250) {
      const pt = computeDistanceTimeCurvePoint(d);
      const x = 45 + (d / 5000) * 405;
      const py = 210 - (pt.pMinutes / 18) * 185;
      const sy = 210 - (pt.sMinutes / 18) * 185;
      pPts.push(`${x.toFixed(1)},${py.toFixed(1)}`);
      sPts.push(`${x.toFixed(1)},${sy.toFixed(1)}`);
    }
    return { p: pPts.join(' '), s: sPts.join(' ') };
  }, []);

  const markerX = 45 + (curvePoint.distanceKm / 5000) * 405;
  const markerPY = 210 - (curvePoint.pMinutes / 18) * 185;
  const markerSY = 210 - (curvePoint.sMinutes / 18) * 185;

  return (
    <div className="space-y-8">
      {/* Section 1: Interactive Travel-Time Curve (0-5000 km) & Origin Time + Saudi Stations Lab */}
      <section className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium text-[#0E6B7B]">
              درسا 6-3 و 6-4 · ص 200 و 206–208 · منحنى (المسافة – زمن الوصول) وحساب زمن البؤرة
            </p>
            <h3 className="text-xl font-bold text-[#171A1D]">
              كيف تقرأ منحنى (P و S) وتحسب بُعد الزلزال وزمن حدوثه الفعلي؟
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFF1EC] rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setCurveDistanceKm(1200)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                Math.abs(curveDistanceKm - 1200) < 120 ? 'bg-white text-[#171A1D] shadow-sm' : 'text-[#525B63]'
              }`}
            >
              تطبيق ص 206 (فارق ≈ 2 د)
            </button>
            <button
              type="button"
              onClick={() => setCurveDistanceKm(4350)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                Math.abs(curveDistanceKm - 4350) < 120 ? 'bg-white text-[#0E6B7B] shadow-sm' : 'text-[#525B63]'
              }`}
            >
              مثال الكتاب (فارق 6 د)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Travel-Time Graph (7/12) */}
          <div className="lg:col-span-7 space-y-4">
            <div dir="ltr" className="rounded-lg border border-[#E5E8E2] bg-[#F6F7F4] overflow-hidden aspect-[480/245]">
              <svg
                viewBox="0 0 480 245"
                className="w-full h-full"
                role="img"
                aria-label="منحنى المسافة وزمن الوصول لموجات P و S حتى مسافة 5000 كم"
              >
                {/* Grid lines */}
                {[0, 1000, 2000, 3000, 4000, 5000].map((d) => {
                  const gx = 45 + (d / 5000) * 405;
                  return (
                    <g key={d}>
                      <line x1={gx} y1="22" x2={gx} y2="210" stroke="#E2E5DE" strokeWidth="1" />
                      <text x={gx} y="226" textAnchor="middle" fill="#525B63" fontSize="9.5" className="font-mono">
                        {d}
                      </text>
                    </g>
                  );
                })}
                {[0, 3, 6, 9, 12, 15, 18].map((m) => {
                  const gy = 210 - (m / 18) * 185;
                  return (
                    <g key={m}>
                      <line x1="45" y1={gy} x2="450" y2={gy} stroke="#E2E5DE" strokeWidth="1" />
                      <text x="38" y={gy + 3} textAnchor="end" fill="#525B63" fontSize="9.5" className="font-mono">
                        {m}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1="45" y1="22" x2="45" y2="210" stroke="#171A1D" strokeWidth="1.5" />
                <line x1="45" y1="210" x2="450" y2="210" stroke="#171A1D" strokeWidth="1.5" />
                <text x="247" y="241" textAnchor="middle" fill="#171A1D" fontSize="10.5" fontWeight="700">
                  المسافة عن المركز السطحي (km)
                </text>
                <text x="15" y="118" textAnchor="middle" fill="#171A1D" fontSize="10" fontWeight="700" transform="rotate(-90 15 118)">
                  زمن الوصول (دقيقة)
                </text>

                {/* S Curve (Red) & P Curve (Teal) */}
                <polyline fill="none" stroke="#C8431F" strokeWidth="2.8" points={curvePolylines.s} />
                <polyline fill="none" stroke="#0E6B7B" strokeWidth="2.8" points={curvePolylines.p} />

                <text x="454" y="42" fill="#C8431F" fontSize="11" fontWeight="700">S</text>
                <text x="454" y="116" fill="#0E6B7B" fontSize="11" fontWeight="700">P</text>

                {/* Selected Distance Lag Bracket */}
                <line x1={markerX} y1={markerSY} x2={markerX} y2="210" stroke="#171A1D" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1={markerX} y1={markerSY} x2={markerX} y2={markerPY} stroke="#171A1D" strokeWidth="3.5" />
                <circle cx={markerX} cy={markerPY} r="4.5" fill="#0E6B7B" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx={markerX} cy={markerSY} r="4.5" fill="#C8431F" stroke="#FFFFFF" strokeWidth="1.5" />

                <rect
                  x={Math.min(350, Math.max(55, markerX - 52))}
                  y={Math.max(12, (markerPY + markerSY) / 2 - 12)}
                  width="104"
                  height="21"
                  rx="4"
                  fill="#FFFFFF"
                  stroke="#DDE1D9"
                />
                <text
                  x={Math.min(402, Math.max(107, markerX))}
                  y={Math.max(26, (markerPY + markerSY) / 2 + 2)}
                  textAnchor="middle"
                  fill="#171A1D"
                  fontSize="10"
                  fontWeight="700"
                >
                  الفارق: {curvePoint.lagMinutes} د
                </text>
              </svg>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="curve-dist-slider" className="font-semibold text-[#171A1D]">
                  حرّك مسافة المحطة على المنحنى:
                </label>
                <span dir="ltr" className="font-mono tabular-nums font-bold text-[#0E6B7B]" data-testid="curve-distance-val">
                  {curvePoint.distanceKm.toLocaleString('en-US')} km
                </span>
              </div>
              <input
                id="curve-dist-slider"
                type="range"
                min={300}
                max={4800}
                step={50}
                value={curveDistanceKm}
                onChange={(e) => setCurveDistanceKm(Number(e.target.value))}
                className="atlas-slider slider-seismic"
              />
            </div>
          </div>

          {/* Computed Origin Time + Saudi Data Lab Table (5/12) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-4 space-y-2.5 text-xs">
              <div className="font-bold text-sm text-[#171A1D]">حساب زمن حدوث الزلزال في البؤرة (ص 207)</div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white border border-[#E5E8E2] rounded p-2">
                  <span className="text-[#525B63] block">سفر موجة P</span>
                  <span className="font-mono tabular-nums font-bold text-[#0E6B7B] text-sm">
                    {curvePoint.pMinutes} دقيقة
                  </span>
                </div>
                <div className="bg-white border border-[#E5E8E2] rounded p-2">
                  <span className="text-[#525B63] block">سفر موجة S</span>
                  <span className="font-mono tabular-nums font-bold text-[#C8431F] text-sm">
                    {curvePoint.sMinutes} دقيقة
                  </span>
                </div>
                <div className="bg-white border border-[#E5E8E2] rounded p-2">
                  <span className="text-[#525B63] block">زمن البدء (لو وصلت 10:00)</span>
                  <span dir="ltr" className="font-mono tabular-nums font-bold text-[#171A1D] text-sm" data-testid="origin-time-val">
                    {originTimeStr}
                  </span>
                </div>
              </div>
              <p className="text-[#525B63] leading-relaxed">
                إذا وصلت موجة <span className="font-mono font-semibold">P</span> عند الساعة <span dir="ltr" className="font-mono tabular-nums">10:00</span>، نطرح زمن سفرها (<span dir="ltr" className="font-mono tabular-nums">{curvePoint.pMinutes}</span> د) فنجد أن الزلزال بدأ في البؤرة الساعة <strong className="text-[#171A1D]" dir="ltr">{originTimeStr}</strong>.
              </p>
            </div>

            {/* Real Saudi Seismic Network Data Lab (p. 208) */}
            <div className="border border-[#E5E8E2] rounded-lg p-4 space-y-2.5 text-xs">
              <div className="font-bold text-sm text-[#171A1D]">
                مختبر تحليل البيانات السعودي الحقيقي (ص 208)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-[#DDE1D9] text-[#525B63]">
                      <th className="py-1.5 pe-2 font-semibold">المحطة</th>
                      <th className="py-1.5 px-2 font-semibold">وصول P</th>
                      <th className="py-1.5 px-2 font-semibold">وصول S</th>
                      <th className="py-1.5 ps-2 font-semibold">الفارق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF1EC]">
                    {SAUDI_STATIONS.map((st) => {
                      const lag = parseStationLag(st.pTime, st.sTime);
                      return (
                        <tr key={st.code}>
                          <td className="py-2 pe-2 font-bold text-[#171A1D] whitespace-nowrap">
                            {st.name} <span className="font-mono text-[10px] text-[#525B63]">({st.code})</span>
                          </td>
                          <td dir="ltr" className="py-2 px-2 font-mono tabular-nums text-[#0E6B7B]">{st.pTime}</td>
                          <td dir="ltr" className="py-2 px-2 font-mono tabular-nums text-[#C8431F]">{st.sTime}</td>
                          <td dir="ltr" className="py-2 ps-2 font-mono tabular-nums font-bold text-[#171A1D]">{lag.lagText}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[#525B63] leading-relaxed">
                <strong>الاستنتاج:</strong> محطة <strong>بيشة</strong> ذات الفارق الأكبر (<span dir="ltr" className="font-mono">5:00</span>) هي الأبعد، و<strong>عقلة الصقور</strong> (<span dir="ltr" className="font-mono">2:35</span>) هي الأقرب؛ ومصادر الخطأ تشمل دقة قراءة التوقيت واختلاف كثافة الصخور.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Rock Deformation 3 Stages & Seismometer Inertia (pp. 196-199) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#C8431F]">
              درس 6-3 · ص 196 · كيف تنشأ الزلازل وسلوك الصخور تحت الإجهاد؟
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">
              مراحل تشوّه الصخر قبل الكسر (المرن ← اللدن ← الانزلاق)
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {DEFORMATION_STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStage(st.id)}
                className={`px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  stage === st.id
                    ? 'bg-[#C8431F] text-white border-[#C8431F]'
                    : 'bg-[#FAFBF9] text-[#525B63] border-[#E5E8E2] hover:border-[#C8431F]'
                }`}
              >
                {st.title}
              </button>
            ))}
          </div>

          {/* Visual strain meter + bend strip */}
          <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#171A1D]">{currentStage.title}</span>
              <span className="font-mono tabular-nums text-[#C8431F]">
                تراكم الإجهاد: {currentStage.bendPercent}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#E5E8E2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C8431F] transition-all duration-300"
                style={{ width: `${currentStage.bendPercent}%` }}
              />
            </div>
            <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed">{currentStage.desc}</p>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0E6B7B]">
              درس 6-3 · ص 198–199 · الفيزياء داخل جهاز الرصد
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">
              كيف يسجّل السيزمومتر اهتزاز الأرض دون أن يهتز القلم نفسه؟
            </h3>
            <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed">
              يعتمد السيزمومتر الميكانيكي على <strong className="text-[#171A1D]">القصور الذاتي (Inertia)</strong>: الكتلة الثقيلة والقلم المعلّقان يبقيان ثابتين في موضعهما، بينما يهتز الإطار المثبت في الصخر وأسطوانة الورق الدوّارة تحت القلم فترسم السيزموجرام!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-[#EFF1EC]">
            <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3 space-y-1">
              <strong className="text-[#171A1D] block">السيزمومتر الحديث</strong>
              <p className="text-[#525B63] leading-relaxed">
                يحوّل الاهتزاز لإشارات إلكترونية تُرسل عبر <strong>الأقمار الاصطناعية</strong> مباشرة إلى الحواسيب لرصد الزلازل لحظياً.
              </p>
            </div>
            <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-3 space-y-1">
              <strong className="text-[#C8431F] block">العمق مقابل القوة (تقويم ص 209)</strong>
              <p className="text-[#525B63] leading-relaxed">
                قد يسبّب زلزال <strong>ضحل بقوة 6</strong> دماراً أكبر من <strong>عميق بقوة 8</strong>؛ لأن طاقة العميق تتشتت قبل بلوغها السطح.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Earth Interior Densities/Minerals, Seismic Tomography & Global Belts (pp. 200-202 & 208) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#525B63]">
              الشكل 6-25 · ص 200–202 · بنية الأرض الكيميائية والكثافات
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">
              ماذا يوجد في كل طبقة؟ (البيرودوتيت، الأوليفين، وكثافات الأرض)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-[#DDE1D9] text-[#525B63]">
                  <th className="py-2 pe-2 font-semibold">الطبقة</th>
                  <th className="py-2 px-2 font-semibold">الكثافة</th>
                  <th className="py-2 px-2 font-semibold">الحالة</th>
                  <th className="py-2 ps-2 font-semibold">التركيب المعدني / الصخري</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1EC]">
                {EARTH_DENSITIES.map((row) => (
                  <tr key={row.layer}>
                    <td className="py-2.5 pe-2 font-bold text-[#171A1D] whitespace-nowrap">{row.layer}</td>
                    <td dir="ltr" className="py-2.5 px-2 font-mono tabular-nums text-[#0E6B7B] font-semibold whitespace-nowrap">{row.density}</td>
                    <td className="py-2.5 px-2 text-[#525B63] whitespace-nowrap">{row.state}</td>
                    <td className="py-2.5 ps-2 text-[#525B63]">{row.composition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0E6B7B]">
              ص 202 و 208 · التصوير المقطعي الزلزالي وأحزمة الزلازل
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">
              كيف نرسم صوراً لباطن الأرض بالبرودة والحرارة؟
            </h3>
            <p className="text-xs text-[#525B63] leading-relaxed">
              في <strong>التصوير المقطعي الزلزالي</strong>: المناطق <strong>الباردة</strong> كالصفيحة الغاطسة تُسرّع الأمواج (تظهر باللون <strong className="text-[#0E6B7B]">الأزرق</strong>)، بينما المناطق <strong>الساخنة</strong> تُبطئها (تظهر باللون <strong className="text-[#C8431F]">الأحمر</strong>).
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#EFF1EC] text-xs">
            <div className="font-bold text-[#171A1D]">
              أحزمة الزلازل العالمية (~1 مليون هزّة محسوسة سنوياً، ص 208):
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-2.5">
                <span className="text-lg font-mono font-bold tabular-nums text-[#C8431F] block">80%</span>
                <span className="text-[11px] text-[#525B63]">حزام المحيط الهادئ</span>
              </div>
              <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-2.5">
                <span className="text-lg font-mono font-bold tabular-nums text-[#0E6B7B] block">15%</span>
                <span className="text-[11px] text-[#525B63]">حزام البحر المتوسط</span>
              </div>
              <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-2.5">
                <span className="text-lg font-mono font-bold tabular-nums text-[#171A1D] block">5%</span>
                <span className="text-[11px] text-[#525B63]">ظهور المحيطات وداخل الصفائح</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
