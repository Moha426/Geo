import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { WaveMotionSimulator } from './WaveMotionSimulator';
import { EarthquakeDeepDive } from './EarthquakeDeepDive';
import {
  FAULT_MODES,
  MERCALLI_SCALE,
  calculateAmplitudeRatio,
  calculateEnergyRatio,
  computeWaveArrivals,
  describeMagnitude,
  formatArabicNumber,
  type FaultMode,
} from '../utils/earthScience';

export function EarthquakeLab() {
  const [faultMode, setFaultMode] = useState<FaultMode>('normal');
  const [distanceKm, setDistanceKm] = useState(320);
  const [magnitude, setMagnitude] = useState(7.0);
  const [compareMag, setCompareMag] = useState(5.0);
  const [quakeProgress, setQuakeProgress] = useState(0); // 0 = resting, 0..1 active wave animation
  const [isQuaking, setIsQuaking] = useState(false);
  const [shadowWave, setShadowWave] = useState<'P' | 'S'>('S');
  const [mercalliNum, setMercalliNum] = useState<number>(6);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  const faultInfo = FAULT_MODES[faultMode];
  const selectedMercalli = MERCALLI_SCALE[mercalliNum - 1] ?? MERCALLI_SCALE[0];
  const arrivals = useMemo(() => computeWaveArrivals(distanceKm), [distanceKm]);
  const magDesc = useMemo(() => describeMagnitude(magnitude), [magnitude]);
  const lowMag = Math.min(magnitude, compareMag);
  const highMag = Math.max(magnitude, compareMag);
  const ampRatio = useMemo(() => calculateAmplitudeRatio(lowMag, highMag), [lowMag, highMag]);
  const energyRatio = useMemo(() => calculateEnergyRatio(lowMag, highMag), [lowMag, highMag]);

  const triggerQuake = () => {
    setIsQuaking(true);
    setQuakeProgress(0.01);
    const start = performance.now();
    const durationMs = 3600;

    if (animRef.current) cancelAnimationFrame(animRef.current);

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      setQuakeProgress(p);
      if (p < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        setIsQuaking(false);
      }
    };
    animRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // Draw live Seismograph waveform canvas synced with P, S, Surface arrival times and progress
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const midY = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Subtle paper grid
    ctx.fillStyle = '#F6F7F4';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#E2E5DE';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center baseline
    ctx.strokeStyle = '#C8CEC4';
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    // Scale total horizontal timeline relative to surface arrival + padding
    const totalSec = Math.max(90, arrivals.surfaceTimeSec * 1.35);
    const pX = (arrivals.pTimeSec / totalSec) * (width - 36) + 18;
    const sX = (arrivals.sTimeSec / totalSec) * (width - 36) + 18;
    const lX = (arrivals.surfaceTimeSec / totalSec) * (width - 36) + 18;

    const activeX = quakeProgress > 0 ? 18 + quakeProgress * (width - 36) : width - 18;
    const magFactor = Math.min(1.25, 0.38 + (magnitude - 3) * 0.16);

    // Arrival marker lines (Arabic-safe font for 'سطحية')
    const drawMarker = (x: number, label: string, color: string, isArabic = false) => {
      ctx.strokeStyle = color;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, 22);
      ctx.lineTo(x, height - 18);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.font = isArabic
        ? '700 11.5px "IBM Plex Sans Arabic", "Cairo", sans-serif'
        : '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, 14);
    };

    // Highlighted P-S lag bracket zone so students grasp the distance method visually
    ctx.fillStyle = 'rgba(14, 107, 123, 0.08)';
    ctx.fillRect(pX, 22, Math.max(0, sX - pX), height - 40);
    ctx.strokeStyle = '#0E6B7B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pX, height - 11);
    ctx.lineTo(sX, height - 11);
    ctx.stroke();
    ctx.fillStyle = '#0E6B7B';
    ctx.font = '600 10.5px "IBM Plex Sans Arabic", "Cairo", sans-serif';
    ctx.textAlign = 'center';
    if (sX - pX > 46) {
      ctx.fillText(`الفارق: ${arrivals.spLagSec} ث`, (pX + sX) / 2, height - 2);
    }

    drawMarker(pX, 'P', '#0E6B7B');
    drawMarker(sX, 'S', '#C8431F');
    drawMarker(lX, 'سطحية', '#171A1D', true);

    // Trace seismogram line
    ctx.strokeStyle = '#171A1D';
    ctx.lineWidth = 2;
    ctx.beginPath();

    let lastY = midY;
    for (let x = 18; x <= activeX; x += 2) {
      let y = midY;
      // Small background tremor
      let amp = 1.4;
      let freq = 0.25;

      if (x >= pX && x < sX) {
        const local = (x - pX) / Math.max(1, sX - pX);
        amp = (13 * magFactor) * (1 - 0.3 * local);
        freq = 0.68;
      } else if (x >= sX && x < lX) {
        const local = (x - sX) / Math.max(1, lX - sX);
        amp = (28 * magFactor) * (1 - 0.22 * local);
        freq = 0.44;
      } else if (x >= lX) {
        const decay = Math.exp(-(x - lX) / 96);
        amp = (50 * magFactor) * decay + 2;
        freq = 0.25;
      }

      y += Math.sin(x * freq) * Math.cos(x * 0.11) * amp;
      lastY = y;
      if (x === 18) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Glowing Pen tip indicator during animation
    if (quakeProgress > 0 && quakeProgress < 1) {
      ctx.fillStyle = 'rgba(200, 67, 31, 0.25)';
      ctx.beginPath();
      ctx.arc(activeX, lastY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C8431F';
      ctx.beginPath();
      ctx.arc(activeX, lastY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [arrivals, magnitude, quakeProgress]);

  // Visual displacement & dynamic building resonance sway synced to magnitude
  const displacement = isQuaking || quakeProgress > 0.2 ? Math.min(24, 10 + (magnitude - 3) * 2.1) : 6;
  const hangingBlockTransform =
    faultMode === 'normal'
      ? `translate(-${displacement * 0.5}, ${displacement})`
      : faultMode === 'reverse'
        ? `translate(${displacement * 0.5}, -${displacement})`
        : `translate(${displacement}, 0)`;

  const buildingSwayDeg =
    isQuaking && quakeProgress > 0.12
      ? Math.sin(quakeProgress * 46) * (1.5 + (magnitude - 3) * 1.45) * Math.max(0.2, 1 - quakeProgress * 0.8)
      : 0;

  return (
    <div className="space-y-10">
      {/* Header row with fault mode selector */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#525B63]">
            مختبر الزلازل وراسم الموجات · قارن بين الفوالق والموجات ومقياس ريختر
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171A1D]">
            شاهد الصخر ينكسر والموجات تتسابق إلى جهاز السيزموجراف
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFF1EC] rounded-lg w-fit">
          {(['normal', 'reverse', 'strike-slip'] as FaultMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFaultMode(mode)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                faultMode === mode
                  ? 'bg-white text-[#171A1D] shadow-sm'
                  : 'text-[#525B63] hover:text-[#171A1D]'
              }`}
            >
              {FAULT_MODES[mode].name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Zone Interactive Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Stage: Fault Cross-section + Live Seismograph Canvas (7/12) */}
        <div className="lg:col-span-7 bg-white border border-[#DDE1D9] rounded-xl p-4 sm:p-6 space-y-5">
          {/* Interactive Fault Cross-Section SVG */}
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-lg font-bold text-[#171A1D]" data-testid="fault-mode-title">
                {faultInfo.name} · {faultInfo.stressName}
              </h3>
              <span className="text-xs text-[#0E6B7B] font-semibold">{faultInfo.boundaryType}</span>
            </div>

            <div
              dir="ltr"
              className={`relative w-full aspect-[600/240] bg-[#F6F7F4] rounded-lg border border-[#E5E8E2] overflow-hidden ${
                isQuaking && quakeProgress < 0.28 ? 'animate-quake' : ''
              }`}
            >
              <svg viewBox="0 0 600 240" className="w-full h-full" role="img" aria-label={`مقطع ${faultInfo.name}`}>
                {/* Sky */}
                <rect x="0" y="0" width="600" height="72" fill="#EEF1EC" />

                {/* Left (Footwall) strata */}
                <g>
                  <polygon points="0,72 325,72 245,240 0,240" fill="#B9B2A2" />
                  <polygon points="0,108 308,108 290,145 0,145" fill="#9E9787" />
                  <polygon points="0,175 276,175 262,205 0,205" fill="#7D796E" />
                </g>

                {/* Right (Hanging wall) strata with displacement */}
                <g
                  style={{
                    transform: hangingBlockTransform,
                    transition: 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <polygon points="325,72 600,72 600,260 235,260" fill="#C4BCAE" />
                  <polygon points="308,108 600,108 600,145 290,145" fill="#A69E8E" />
                  <polygon points="276,175 600,175 600,205 262,205" fill="#858176" />
                </g>

                {/* Diagonal Fault Plane Line */}
                <line x1="325" y1="72" x2="245" y2="240" stroke="#171A1D" strokeWidth="2.5" />

                {/* Animated Seismic Wave Rings radiating from Focus (P teal, S vermilion, Surface rolling) */}
                {quakeProgress > 0 && (
                  <>
                    <circle
                      cx="285"
                      cy="158"
                      r={quakeProgress * 320}
                      fill="none"
                      stroke="#0E6B7B"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                      opacity={Math.max(0, 1 - quakeProgress)}
                    />
                    <circle
                      cx="285"
                      cy="158"
                      r={Math.max(0, quakeProgress - 0.14) * 255}
                      fill="none"
                      stroke="#C8431F"
                      strokeWidth="3"
                      opacity={Math.max(0, 0.96 - quakeProgress)}
                    />
                    <circle
                      cx="285"
                      cy="158"
                      r={Math.max(0, quakeProgress - 0.3) * 190}
                      fill="none"
                      stroke="#C8431F"
                      strokeWidth="1.5"
                      opacity={Math.max(0, 0.65 - quakeProgress)}
                    />
                    {/* Surface wave shimmer along ground plane */}
                    {quakeProgress > 0.18 && (
                      <path
                        d={`M 0 72 Q 140 ${72 + Math.sin(quakeProgress * 38) * 6} 285 72 T 600 72`}
                        fill="none"
                        stroke="#242A30"
                        strokeWidth="2.5"
                        opacity={Math.max(0, 0.85 - quakeProgress * 0.9)}
                      />
                    )}
                  </>
                )}

                {/* Vertical plumb line connecting Focus to Epicenter */}
                <line
                  x1="285"
                  y1="72"
                  x2="285"
                  y2="158"
                  stroke="#0E6B7B"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />

                {/* Focus Point */}
                <circle cx="285" cy="158" r="8" fill="#C8431F" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="132" y="145" width="128" height="25" rx="4" fill="#FFFFFF" opacity="0.92" />
                <text x="196" y="162" textAnchor="middle" fill="#171A1D" fontSize="13" fontWeight="700">
                  Focus · البؤرة
                </text>

                {/* Epicenter Point */}
                <circle cx="285" cy="72" r="6.5" fill="#0E6B7B" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="205" y="34" width="160" height="24" rx="4" fill="#FFFFFF" opacity="0.92" />
                <text x="285" y="50" textAnchor="middle" fill="#0E6B7B" fontSize="13" fontWeight="700">
                  Epicenter · المركز السطحي
                </text>

                {/* Small Test Tower swaying dynamically with earthquake magnitude */}
                <g transform={`translate(432, 72) rotate(${buildingSwayDeg})`}>
                  <rect x="-11" y="-44" width="22" height="44" fill="#525B63" rx="1.5" />
                  <rect x="-7" y="-38" width="5" height="6" fill="#F6F7F4" />
                  <rect x="2" y="-38" width="5" height="6" fill="#F6F7F4" />
                  <rect x="-7" y="-26" width="5" height="6" fill="#F6F7F4" />
                  <rect x="2" y="-26" width="5" height="6" fill="#F6F7F4" />
                  <rect x="-7" y="-14" width="5" height="6" fill="#F6F7F4" />
                  <rect x="2" y="-14" width="5" height="6" fill="#F6F7F4" />
                  <text x="0" y="-50" textAnchor="middle" fill="#525B63" fontSize="9.5" fontWeight="600">
                    مبنى
                  </text>
                </g>

                {/* Small Seismograph Station Building */}
                <g transform="translate(500, 44)">
                  <rect x="0" y="0" width="38" height="28" fill="#242A30" rx="2" />
                  <rect x="7" y="8" width="8" height="8" fill="#F6F7F4" />
                  <rect x="23" y="8" width="8" height="8" fill="#F6F7F4" />
                  <text x="19" y="-8" textAnchor="middle" fill="#525B63" fontSize="11" fontWeight="600">
                    محطة الرصد
                  </text>
                </g>

                {/* Force direction arrows */}
                <text x="58" y="96" fill="#171A1D" fontSize="12" fontWeight="700">
                  {faultMode === 'normal' ? '← شدّ' : faultMode === 'reverse' ? 'ضغط →' : 'قصّ ⇄'}
                </text>
                <text x="542" y="96" textAnchor="end" fill="#171A1D" fontSize="12" fontWeight="700">
                  {faultMode === 'normal' ? 'شدّ →' : faultMode === 'reverse' ? '← ضغط' : 'قصّ ⇄'}
                </text>
              </svg>
            </div>
          </div>

          {/* Live Seismograph Canvas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-sm font-bold text-[#171A1D]">
                مخطط السيزموجراف الحيّ (رسم الاهتزازات)
              </h4>
              <span className="text-xs text-[#525B63]">
                <span dir="ltr" className="font-mono tabular-nums">P: {arrivals.pTimeSec}s</span>
                <span aria-hidden="true"> · </span>
                <span dir="ltr" className="font-mono tabular-nums">S: {arrivals.sTimeSec}s</span>
                <span aria-hidden="true"> · </span>
                الفارق: <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">{arrivals.spLagSec}s</span>
              </span>
            </div>
            <div className="rounded-lg border border-[#E5E8E2] overflow-hidden bg-[#F6F7F4]">
              <canvas
                ref={canvasRef}
                width={640}
                height={155}
                className="w-full h-[155px] block"
                data-testid="seismograph-canvas"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E5E8E2]">
            <button
              type="button"
              onClick={triggerQuake}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0E6B7B] hover:bg-[#0B5562] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Activity className="w-4 h-4" aria-hidden="true" />
              {isQuaking ? 'الموجات تنتشر...' : 'أطلق الزلزال'}
            </button>

            <button
              type="button"
              onClick={() => {
                setDistanceKm(320);
                setMagnitude(7.0);
                setCompareMag(5.0);
                setQuakeProgress(0);
                setIsQuaking(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-[#525B63] hover:text-[#171A1D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ms-auto"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              إعادة الضبط
            </button>
          </div>
        </div>

        {/* Sliders & Fault Meaning Deck (5/12) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-white border border-[#DDE1D9] rounded-xl p-5 space-y-5">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="distance-slider" className="font-semibold text-[#171A1D]">
                  بُعد محطة الرصد عن المركز السطحي
                </label>
                <span className="font-mono tabular-nums font-semibold text-[#0E6B7B]" data-testid="distance-value">
                  {distanceKm} كم
                </span>
              </div>
              <input
                id="distance-slider"
                type="range"
                min={50}
                max={900}
                step={10}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="atlas-slider slider-seismic"
              />
              <p className="text-xs text-[#525B63] mt-1.5">
                كلما أبعدت المحطة كبر الفارق الزمني بين موجة P (السريعة 8 كم/ث) وموجة S (الأبطأ 4.5 كم/ث).
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="magnitude-slider" className="font-semibold text-[#171A1D]">
                  قوة الزلزال (ريختر / العزم)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[#C8431F]" data-testid="magnitude-value">
                  {magnitude.toFixed(1)}
                </span>
              </div>
              <input
                id="magnitude-slider"
                type="range"
                min={3}
                max={9}
                step={0.5}
                value={magnitude}
                onChange={(e) => setMagnitude(Number(e.target.value))}
                className="atlas-slider"
              />
              <p className="text-xs text-[#525B63] mt-1.5">
                التصنيف: <strong className="text-[#171A1D]">{magDesc.label}</strong> — {magDesc.effect}
              </p>
            </div>

            {/* Semantic breakdown of the selected fault */}
            <div className="pt-4 border-t border-[#E5E8E2] space-y-2 text-sm">
              <p className="font-semibold text-[#0E6B7B]">لماذا سُمّي {faultInfo.name}؟</p>
              <p className="text-[#171A1D] leading-relaxed">{faultInfo.semanticMeaning}</p>
              <p className="text-[#525B63] leading-relaxed">
                <strong className="text-[#171A1D]">التشبيه العملي:</strong> {faultInfo.analogy}
              </p>
              <p className="text-xs text-[#525B63]">
                <strong className="text-[#171A1D]">مثال واقعي:</strong> {faultInfo.example}
              </p>
            </div>
          </div>

          {/* Logarithmic Richter Energy Comparison */}
          <div className="bg-white border border-[#DDE1D9] rounded-xl p-5 flex-1 space-y-4">
            <div className="space-y-1">
              <h4 className="text-base font-bold text-[#171A1D]">
                مقارنة الطاقة الفعلية (ريختر ليس مسطرة خطية!)
              </h4>
              <p className="text-xs text-[#525B63]">
                قارن قوة الزلزال الحالي ({magnitude.toFixed(1)}) مع زلزال مرجعي لتفهم لماذا فارق درجتين كارثي:
              </p>
            </div>

            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="compare-mag" className="text-[#525B63]">
                زلزال المقارنة:
              </label>
              <div className="flex items-center gap-1 p-0.5 bg-[#EFF1EC] rounded-md">
                {[4.0, 5.0, 6.0, 7.0].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setCompareMag(v)}
                    className={`px-2.5 py-1 font-mono tabular-nums rounded text-xs cursor-pointer transition-colors ${
                      compareMag === v ? 'bg-white text-[#171A1D] font-semibold shadow-sm' : 'text-[#525B63]'
                    }`}
                  >
                    {v.toFixed(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2]">
                <span className="text-xs text-[#525B63] block">سعة الاهتزاز</span>
                <span
                  dir="ltr"
                  className="text-2xl font-mono font-bold tabular-nums text-[#0E6B7B] inline-block"
                  data-testid="amplitude-ratio"
                >
                  ×{formatArabicNumber(ampRatio)}
                </span>
              </div>
              <div className="bg-[#F6F7F4] rounded-lg p-3.5 border border-[#E5E8E2]">
                <span className="text-xs text-[#525B63] block">الطاقة المحررة</span>
                <span
                  dir="ltr"
                  className="text-2xl font-mono font-bold tabular-nums text-[#C8431F] inline-block"
                  data-testid="energy-ratio"
                >
                  ×{formatArabicNumber(energyRatio)}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#525B63] leading-relaxed">
              حسب الكتاب (ص 204): كل درجة على مقياس رختر تساوي <span dir="ltr" className="font-mono tabular-nums">×10</span> في السعة و<span dir="ltr" className="font-mono tabular-nums">≈ ×32</span> في الطاقة. زلزال بقوة{' '}
              <span className="font-mono tabular-nums font-semibold text-[#171A1D]">{highMag.toFixed(1)}</span> يطلق طاقة أكبر بـ{' '}
              <span className="font-mono tabular-nums font-semibold text-[#C8431F]">
                {formatArabicNumber(energyRatio)} ضعف
              </span>{' '}
              من زلزال بقوة{' '}
              <span className="font-mono tabular-nums font-semibold text-[#171A1D]">{lowMag.toFixed(1)}</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Shadow Zones (P vs S) & Modified Mercalli Scale (I-XII) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Earth Interior Shadow Zones SVG */}
        <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#525B63]">
                درس 6-3 · ص 200–202 · الدليل على سيولة اللب الخارجي
              </p>
              <h3 className="text-lg font-bold text-[#171A1D]">نطاقات الظل الزلزالي داخل الأرض</h3>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg">
              <button
                type="button"
                onClick={() => setShadowWave('P')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  shadowWave === 'P' ? 'bg-white text-[#0E6B7B] shadow-sm' : 'text-[#525B63]'
                }`}
              >
                أمواج P
              </button>
              <button
                type="button"
                onClick={() => setShadowWave('S')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  shadowWave === 'S' ? 'bg-white text-[#C8431F] shadow-sm' : 'text-[#525B63]'
                }`}
              >
                أمواج S
              </button>
            </div>
          </div>

          <div dir="ltr" className="w-full aspect-[400/270] bg-[#F6F7F4] rounded-lg border border-[#E5E8E2] overflow-hidden">
            <svg
              viewBox="0 0 400 270"
              className="w-full h-full"
              role="img"
              aria-label={`مقطع باطن الأرض ونطاق ظل ${shadowWave === 'P' ? 'الأمواج الأولية P' : 'الأمواج الثانوية S'}`}
            >
              {/* Mantle outer circle */}
              <circle cx="200" cy="135" r="108" fill="#E3E0D6" stroke="#3A4046" strokeWidth="1.5" />

              {/* Shadow Zone Wedges */}
              {shadowWave === 'S' ? (
                /* S shadow zone: 103° to 180° on both sides */
                <path
                  d="M 200 135 L 94.7 159.3 A 108 108 0 0 0 305.3 159.3 Z"
                  fill="#C8431F"
                  opacity="0.16"
                />
              ) : (
                /* P shadow zones: 103° to 143° on each side */
                <>
                  <path
                    d="M 200 135 L 94.7 159.3 A 108 108 0 0 0 135 221.3 Z"
                    fill="#0E6B7B"
                    opacity="0.2"
                  />
                  <path
                    d="M 200 135 L 305.3 159.3 A 108 108 0 0 1 265 221.3 Z"
                    fill="#0E6B7B"
                    opacity="0.2"
                  />
                </>
              )}

              {/* Outer Core (Liquid) */}
              <circle cx="200" cy="135" r="59" fill="#E69A4C" stroke="#9C5619" strokeWidth="1.2" />
              {/* Inner Core (Solid) */}
              <circle cx="200" cy="135" r="24" fill="#B84B1D" stroke="#6E240B" strokeWidth="1.2" />

              {/* Wave paths from Focus at top (200, 27) */}
              {shadowWave === 'P' ? (
                <g fill="none" stroke="#0E6B7B" strokeWidth="1.8" opacity="0.88">
                  <path d="M 200 27 Q 130 85 95 159" />
                  <path d="M 200 27 Q 270 85 305 159" />
                  <path d="M 200 27 Q 160 88 164 115 Q 170 155 152 212" />
                  <path d="M 200 27 Q 240 88 236 115 Q 230 155 248 212" />
                  <path d="M 200 27 L 200 243" strokeDasharray="4 3" />
                </g>
              ) : (
                <g fill="none" stroke="#C8431F" strokeWidth="1.8" opacity="0.88">
                  <path d="M 200 27 Q 125 80 95 159" />
                  <path d="M 200 27 Q 275 80 305 159" />
                  <path d="M 200 27 Q 165 65 148 106" strokeDasharray="3 3" />
                  <path d="M 200 27 Q 235 65 252 106" strokeDasharray="3 3" />
                  <line x1="143" y1="102" x2="153" y2="112" strokeWidth="2.2" />
                  <line x1="153" y1="102" x2="143" y2="112" strokeWidth="2.2" />
                  <line x1="247" y1="102" x2="257" y2="112" strokeWidth="2.2" />
                  <line x1="257" y1="102" x2="247" y2="112" strokeWidth="2.2" />
                </g>
              )}

              {/* Focus Star/Dot */}
              <circle cx="200" cy="27" r="6" fill="#C8431F" stroke="#FFFFFF" strokeWidth="2" />
              <rect x="155" y="4" width="90" height="17" rx="3" fill="#FFFFFF" opacity="0.92" />
              <text x="200" y="16" textAnchor="middle" fill="#171A1D" fontSize="10" fontWeight="700">
                البؤرة (0°)
              </text>

              {/* Layer & Degree labels */}
              <rect x="167" y="128" width="66" height="15" rx="3" fill="#FFFFFF" opacity="0.9" />
              <text x="200" y="139" textAnchor="middle" fill="#6E240B" fontSize="9.5" fontWeight="700">
                لب داخلي صلب
              </text>
              <rect x="162" y="167" width="76" height="15" rx="3" fill="#FFFFFF" opacity="0.9" />
              <text x="200" y="178" textAnchor="middle" fill="#7D410E" fontSize="9.5" fontWeight="700">
                لب خارجي سائل
              </text>

              <text x="72" y="164" textAnchor="end" fill="#171A1D" fontSize="10" fontWeight="600">
                103°
              </text>
              <text x="328" y="164" textAnchor="start" fill="#171A1D" fontSize="10" fontWeight="600">
                103°
              </text>
              {shadowWave === 'P' && (
                <>
                  <text x="122" y="232" textAnchor="end" fill="#0E6B7B" fontSize="10" fontWeight="700">
                    143°
                  </text>
                  <text x="278" y="232" textAnchor="start" fill="#0E6B7B" fontSize="10" fontWeight="700">
                    143°
                  </text>
                </>
              )}

            </svg>
          </div>

          <div
            className={`text-xs font-bold rounded-lg px-3 py-2 flex items-center justify-center gap-2 border ${
              shadowWave === 'P'
                ? 'bg-[#F4F9FA] text-[#0E6B7B] border-[#CFE2E6]'
                : 'bg-[#FBECE8] text-[#C8431F] border-[#EBC0B4]'
            }`}
          >
            <span>نطاق ظل الأمواج {shadowWave === 'P' ? 'الأولية (P)' : 'الثانوية (S)'}:</span>
            <span dir="ltr" className="font-mono tabular-nums">
              {shadowWave === 'P' ? '103° – 143°' : '103° – 180°'}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed" data-testid="shadow-zone-desc">
            {shadowWave === 'P' ? (
              <>
                <strong className="text-[#0E6B7B]">أمواج P الأولية:</strong> تخترق السائل لكنها تنكسر بشدة عند حدّ اللب الخارجي، فيتشكّل نطاق ظل بين{' '}
                <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">103°–143°</span> ثم تعاود الظهور بعدها.
              </>
            ) : (
              <>
                <strong className="text-[#C8431F]">أمواج S الثانوية:</strong> لا تنتقل عبر السوائل أبداً؛ لذلك تتوقف عند اللب الخارجي السائل ويختفي أثرها تماماً بين{' '}
                <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#171A1D]">103°–180°</span> — وهذا الدليل القاطع على سيولة اللب الخارجي!
              </>
            )}
          </p>
        </div>

        {/* Interactive Modified Mercalli Scale (I - XII) */}
        <div className="lg:col-span-6 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#525B63]">
              الجدول 6-2 · ص 205 · قياس الشدة والأثر (لا الطاقة!)
            </p>
            <h3 className="text-lg font-bold text-[#171A1D]">مقياس ميركالي المعدّل (I إلى XII)</h3>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1">
              {MERCALLI_SCALE.map((lvl) => {
                const active = lvl.num === mercalliNum;
                return (
                  <button
                    key={lvl.roman}
                    type="button"
                    onClick={() => setMercalliNum(lvl.num)}
                    aria-label={`شدة ميركالي ${lvl.roman}`}
                    className={`py-2 text-xs font-mono font-bold rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C8431F] text-white border-[#C8431F]'
                        : 'bg-[#F6F7F4] text-[#525B63] border-[#E5E8E2] hover:border-[#C8431F] hover:text-[#171A1D]'
                    }`}
                  >
                    {lvl.roman}
                  </button>
                );
              })}
            </div>

            <div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={mercalliNum}
                onChange={(e) => setMercalliNum(Number(e.target.value))}
                aria-label="منزلق مقياس ميركالي المعدّل"
                className="atlas-slider"
              />
              <div className="flex justify-between text-xs text-[#525B63] mt-1">
                <span>I غير محسوس</span>
                <span>VI–VIII أضرار بالمآذن والمباني</span>
                <span>XII دمار شامل</span>
              </div>
            </div>

            <div className="bg-[#FAFBF9] border border-[#E5E8E2] rounded-xl p-5 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-[#525B63]">الدرجة المختارة</span>
                <span
                  className="text-2xl font-mono font-bold text-[#C8431F]"
                  data-testid="mercalli-roman"
                >
                  {selectedMercalli.roman}{' '}
                  <span className="text-sm text-[#525B63]">({selectedMercalli.num}/12)</span>
                </span>
              </div>
              <p
                className="text-sm sm:text-base font-medium text-[#171A1D] leading-relaxed"
                data-testid="mercalli-description"
              >
                {selectedMercalli.description}
              </p>
            </div>
          </div>

          <p className="text-xs text-[#525B63] pt-3 border-t border-[#E5E8E2] leading-relaxed">
            <strong className="text-[#171A1D]">الفرق عن ريختر/العزم:</strong> للزلزال الواحد <strong>قوة واحدة</strong> تقيس الطاقة في البؤرة، لكن له <strong>درجات شدة مختلفة</strong> على ميركالي حسب البُعد عن المركز السطحي ونوع المباني والتربة.
          </p>
        </div>
      </div>

      {/* Live Particle-Grid Wave Motion Simulator */}
      <WaveMotionSimulator />

      {/* Generated High-Res Earth Interior Wave Plate & 3-Station Triangulation Explainer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#DDE1D9] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#525B63]">لوحة علمية · باطن الأرض والأمواج</p>
            <h3 className="text-lg font-bold text-[#171A1D]">كيف كشفت الزلازل طبقات الأرض المخفية؟</h3>
            <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed">
              تغيّر مسار الموجات (الأخضر المزرق P) وتوقف الموجات المتقطعة (الأحمر S) عند اللب الخارجي هو الدليل المباشر على أنه <strong>سائل</strong>.
            </p>
          </div>
          <div className="rounded-lg overflow-hidden border border-[#E5E8E2] bg-[#FAF8F2]">
            <img
              src="/src/assets/images/earth_interior_waves_1797713836276.jpg"
              alt="مقطع كروي لباطن الأرض يُظهر القشرة والوشاح واللب الخارجي السائل والداخلي الصلب مع انكسار الأمواج الزلزالية"
              referrerPolicy="no-referrer"
              className="w-full h-60 object-contain"
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#0E6B7B]">ص 207 · تحديد موقع المركز السطحي</p>
            <h3 className="text-lg font-bold text-[#171A1D]">لماذا نحتاج 3 محطات رصد بالضبط (التثليث)؟</h3>
            <p className="text-xs sm:text-sm text-[#525B63] leading-relaxed">
              محطة واحدة تعطيك دائرة احتمالات فقط، ومحطتان تتقاطعان في نقطتين، أما <strong>المحطة الثالثة</strong> فتحسم موقع المركز السطحي في نقطة واحدة بدقة (مثل محطات تبوك وحائل وينبع).
            </p>
          </div>

          <div dir="ltr" className="rounded-lg border border-[#E5E8E2] bg-[#F6F7F4] overflow-hidden aspect-[480/210]">
            <svg viewBox="0 0 480 210" className="w-full h-full" role="img" aria-label="تقاطع دوائر ثلاث محطات رصد لتحديد المركز السطحي للزلزال">
              <circle cx="170" cy="70" r="75.3" fill="rgba(14, 107, 123, 0.06)" stroke="#0E6B7B" strokeWidth="1.8" strokeDasharray="5 3" />
              <circle cx="315" cy="82" r="84.1" fill="rgba(200, 67, 31, 0.05)" stroke="#C8431F" strokeWidth="1.8" strokeDasharray="5 3" />
              <circle cx="242" cy="176" r="68.4" fill="rgba(36, 42, 48, 0.05)" stroke="#242A30" strokeWidth="1.8" strokeDasharray="5 3" />

              {/* Stations */}
              <circle cx="170" cy="70" r="5" fill="#0E6B7B" />
              <text x="155" y="64" textAnchor="end" fill="#0E6B7B" fontSize="11.5" fontWeight="700">تبوك</text>

              <circle cx="315" cy="82" r="5" fill="#C8431F" />
              <text x="330" y="76" textAnchor="start" fill="#C8431F" fontSize="11.5" fontWeight="700">حائل</text>

              <circle cx="242" cy="176" r="5" fill="#242A30" />
              <text x="242" y="196" textAnchor="middle" fill="#242A30" fontSize="11.5" fontWeight="700">ينبع</text>

              {/* Exact Intersection Epicenter */}
              <circle cx="235" cy="108" r="10" fill="rgba(200, 67, 31, 0.25)" />
              <circle cx="235" cy="108" r="5.5" fill="#C8431F" stroke="#FFFFFF" strokeWidth="2" />
              <rect x="190" y="83" width="90" height="19" rx="3" fill="#FFFFFF" opacity="0.94" />
              <text x="235" y="96" textAnchor="middle" fill="#C8431F" fontSize="10.5" fontWeight="700">المركز السطحي</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Generated Isometric Fault Illustration & Wave Meaning Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#DDE1D9] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#171A1D]">تشبيه البؤرة والمركز السطحي</h3>
            <p className="text-sm text-[#525B63]">
              الصورة توضح انزلاق الطبقات الصخرية وانتشار الحلقات من نقطة الكسر العميقة (البؤرة) إلى السطح فوقها.
            </p>
          </div>
          <div className="rounded-lg overflow-hidden border border-[#E5E8E2] bg-[#F6F7F4]">
            <img
              src="/src/assets/images/seismic_fault_block_1797687901925.jpg"
              alt="مقطع تكتوني يوضح الفالق والبؤرة والموجات الزلزالية"
              referrerPolicy="no-referrer"
              className="w-full h-56 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 overflow-x-auto">
          <h3 className="text-lg font-bold text-[#171A1D] mb-4">الموجات الزلزالية الثلاث — افهم الحركة فلا تنساها</h3>
          <table className="w-full text-sm text-right border-collapse min-w-[480px]">
            <thead>
              <tr className="border-b border-[#DDE1D9] text-xs text-[#525B63]">
                <th className="py-2.5 pe-3 font-semibold">الموجة</th>
                <th className="py-2.5 px-3 font-semibold">معنى الاسم</th>
                <th className="py-2.5 px-3 font-semibold">كيف تتحرك؟</th>
                <th className="py-2.5 px-3 font-semibold">أين تمر؟</th>
                <th className="py-2.5 ps-3 font-semibold">التشبيه الحي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF1EC]">
              <tr>
                <td className="py-3 pe-3 font-bold text-[#0E6B7B] whitespace-nowrap">الأولية (P)</td>
                <td className="py-3 px-3 text-[#525B63]">Primary: تصل أولاً</td>
                <td className="py-3 px-3 text-[#171A1D]">ضغط وتمدد للأمام والخلف</td>
                <td className="py-3 px-3 text-[#171A1D]">الصلب والسائل والغاز</td>
                <td className="py-3 ps-3 text-[#525B63]">دفع نابض معدني</td>
              </tr>
              <tr>
                <td className="py-3 pe-3 font-bold text-[#C8431F] whitespace-nowrap">الثانوية (S)</td>
                <td className="py-3 px-3 text-[#525B63]">Secondary: تصل ثانياً</td>
                <td className="py-3 px-3 text-[#171A1D]">قصّ عمودي/جانبي</td>
                <td className="py-3 px-3 font-semibold text-[#C8431F]">الصلب فقط (تقف بالسائل)</td>
                <td className="py-3 ps-3 text-[#525B63]">نفض حبل للأعلى والأسفل</td>
              </tr>
              <tr>
                <td className="py-3 pe-3 font-bold text-[#171A1D] whitespace-nowrap">السطحية (L)</td>
                <td className="py-3 px-3 text-[#525B63]">تسري على السطح فقط</td>
                <td className="py-3 px-3 text-[#171A1D]">تدحرج وتموّج أفقي/عمودي</td>
                <td className="py-3 px-3 text-[#171A1D]">القشرة السطحية (الأشد تدميراً)</td>
                <td className="py-3 ps-3 text-[#525B63]">موجة بحر تهزّ القارب</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Chapter 6-3 & 6-4 Reference Modules (Travel Curve, Saudi Lab, Rock Stages, Tomography, Belts) */}
      <EarthquakeDeepDive />
    </div>
  );
}
