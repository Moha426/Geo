import { useEffect, useMemo, useState } from 'react';
import { Flame, RotateCcw, ArrowDownCircle, Info } from 'lucide-react';
import { simulateVolcano } from '../utils/earthScience';
import { VOLCANO_HOTSPOTS } from '../data/conceptsData';
import { VolcanoDeepDive } from './VolcanoDeepDive';

export function VolcanoLab() {
  const [silica, setSilica] = useState(66);
  const [gas, setGas] = useState(72);
  const [isErupting, setIsErupting] = useState(false);
  const [isCaldera, setIsCaldera] = useState(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('chamber');
  const [animTick, setAnimTick] = useState(0);

  const sim = useMemo(() => simulateVolcano(silica, gas), [silica, gas]);
  const selectedHotspot = useMemo(
    () => VOLCANO_HOTSPOTS.find((h) => h.id === selectedHotspotId) ?? VOLCANO_HOTSPOTS[0],
    [selectedHotspotId]
  );

  // Stop eruption burst cleanly after 5.5s so page stays calm
  useEffect(() => {
    if (!isErupting) return;
    const timer = window.setTimeout(() => setIsErupting(false), 5500);
    return () => window.clearTimeout(timer);
  }, [isErupting]);

  // Continuous smooth magma bubble & eruption particle loop (~25fps throttled)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let last = performance.now();
    let emitAccum = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      emitAccum += dt;
      if (emitAccum >= 0.04) {
        const chunk = emitAccum;
        emitAccum = 0;
        setAnimTick((prev) => (prev + chunk * (isErupting ? 1.8 : 0.72)) % 1000);
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isErupting]);

  // Morph volcano SVG silhouette smoothly based on morphology
  const profile = useMemo(() => {
    if (sim.typeId === 'shield') {
      return {
        outer: 'M 40 315 Q 150 280 260 220 L 340 220 Q 450 280 560 315 Z',
        calderaOuter: 'M 40 315 Q 150 285 230 232 L 265 256 L 335 256 L 370 232 Q 450 285 560 315 Z',
        craterY: isCaldera ? 256 : 220,
        conduitWidth: 22,
        lavaColor: '#E55A1C',
        strataLines: [
          'M 75 315 Q 170 286 268 235 L 332 235 Q 430 286 525 315',
          'M 120 315 Q 200 292 276 252 L 324 252 Q 400 292 480 315',
        ],
        lavaFlowPathLeft: 'M 272 222 Q 200 245 110 295',
        lavaFlowPathRight: 'M 328 222 Q 400 245 490 295',
      };
    }
    if (sim.typeId === 'cinder') {
      return {
        outer: 'M 150 315 L 270 155 L 330 155 L 450 315 Z',
        calderaOuter: 'M 150 315 L 245 182 L 272 212 L 328 212 L 355 182 L 450 315 Z',
        craterY: isCaldera ? 212 : 155,
        conduitWidth: 16,
        lavaColor: '#D9481E',
        strataLines: [
          'M 180 315 L 276 185 L 324 185 L 420 315',
          'M 212 315 L 284 220 L 316 220 L 388 315',
        ],
        lavaFlowPathLeft: 'M 272 158 L 222 230',
        lavaFlowPathRight: 'M 328 158 L 378 230',
      };
    }
    return {
      outer: 'M 95 315 Q 195 245 272 115 L 328 115 Q 405 245 505 315 Z',
      calderaOuter: 'M 95 315 Q 175 260 228 185 L 260 222 L 340 222 L 372 185 Q 425 260 505 315 Z',
      craterY: isCaldera ? 222 : 115,
      conduitWidth: 14,
      lavaColor: '#B83416',
      strataLines: [
        'M 135 315 Q 212 252 278 145 L 322 145 Q 388 252 465 315',
        'M 172 315 Q 228 265 282 182 L 318 182 Q 372 265 428 315',
        'M 210 315 Q 248 278 286 222 L 314 222 Q 352 278 390 315',
      ],
      lavaFlowPathLeft: 'M 272 118 Q 230 185 182 255',
      lavaFlowPathRight: 'M 328 118 Q 370 185 418 255',
    };
  }, [sim.typeId, isCaldera]);

  const handleReset = () => {
    setSilica(66);
    setGas(72);
    setIsErupting(false);
    setIsCaldera(false);
    setSelectedHotspotId('chamber');
  };

  const triggerPreset = (preset: 'shield' | 'cinder' | 'composite') => {
    setIsCaldera(false);
    if (preset === 'shield') {
      setSilica(47);
      setGas(28);
    } else if (preset === 'cinder') {
      setSilica(55);
      setGas(68);
    } else {
      setSilica(68);
      setGas(82);
    }
  };

  const plumeScale = 0.65 + (sim.explosivityIndex / 100) * 0.95;

  return (
    <div className="space-y-10">
      {/* Header row with quick morphology selector buttons */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#525B63]">
            مختبر البراكين التفاعلي · اربط التركيب الكيميائي بالشكل والثوران
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#171A1D]">
            لماذا يأخذ البركان شكله؟ غيّر السيليكا والغاز وشاهد بنفسك
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFF1EC] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => triggerPreset('shield')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sim.typeId === 'shield'
                ? 'bg-white text-[#171A1D] shadow-sm'
                : 'text-[#525B63] hover:text-[#171A1D]'
            }`}
          >
            بركان درعي
          </button>
          <button
            type="button"
            onClick={() => triggerPreset('cinder')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sim.typeId === 'cinder'
                ? 'bg-white text-[#171A1D] shadow-sm'
                : 'text-[#525B63] hover:text-[#171A1D]'
            }`}
          >
            بركان مخروطي
          </button>
          <button
            type="button"
            onClick={() => triggerPreset('composite')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sim.typeId === 'composite'
                ? 'bg-white text-[#171A1D] shadow-sm'
                : 'text-[#525B63] hover:text-[#171A1D]'
            }`}
          >
            بركان مركّب
          </button>
        </div>
      </div>

      {/* Main Two-Zone Interactive Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Diagram Stage (7/12) */}
        <div className="lg:col-span-7 bg-white border border-[#DDE1D9] rounded-xl p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
            <div>
              <span className="text-xs text-[#525B63]" data-testid="magma-type-label">
                {sim.magmaArabicName} ({sim.silicaRangeLabel})
              </span>
              <h3 className="text-xl font-bold text-[#171A1D]" data-testid="volcano-type-name">
                {isCaldera ? 'كالديرا (قمة منهارة)' : sim.arabicName}
              </h3>
            </div>
            <div className="text-xs text-[#525B63]">
              انحدار ≈ <span className="font-mono tabular-nums font-medium">{sim.slopeDegrees}°</span>
              <span aria-hidden="true"> · </span>
              ارتفاع العمود ≈ <span className="font-mono tabular-nums font-medium">{sim.plumeHeightKm}</span> كم
            </div>
          </div>

          <div
            dir="ltr"
            className={`relative w-full aspect-[600/410] bg-[#F6F7F4] rounded-lg border border-[#E5E8E2] overflow-hidden ${
              isErupting && sim.explosivityIndex > 55 ? 'animate-quake' : ''
            }`}
          >
            <svg
              viewBox="0 0 600 410"
              className="w-full h-full"
              role="img"
              aria-label={`مقطع تفاعلي لـ ${sim.arabicName}`}
            >
              <defs>
                <linearGradient id="magmaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F58220" />
                  <stop offset="100%" stopColor="#B52B12" />
                </linearGradient>
                <linearGradient id="skyBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EDF0EA" />
                  <stop offset="100%" stopColor="#F6F7F4" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="600" height="315" fill="url(#skyBg)" />

              {/* Subsurface Earth strata */}
              <rect x="0" y="315" width="600" height="30" fill="#D5D2C8" />
              <rect x="0" y="345" width="600" height="32" fill="#B5B2A8" />
              <rect x="0" y="377" width="600" height="33" fill="#8C8B84" />

              {/* Animated Ash & Gas Plume (responds continuously to gas % and eruption state) */}
              {!isCaldera && (
                <g
                  style={{
                    transformOrigin: `300px ${profile.craterY}px`,
                    transform: `scale(${isErupting ? plumeScale * 1.16 : plumeScale * 0.72})`,
                    opacity: isErupting ? 0.96 : 0.48,
                    transition: 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease',
                  }}
                >
                  {[0, 1, 2, 3].map((i) => {
                    const p = (animTick * 0.42 + i * 0.25) % 1;
                    return (
                      <ellipse
                        key={i}
                        cx={298 - p * 95 + Math.sin(p * 4 + i) * 8}
                        cy={profile.craterY - 12 - p * 92}
                        rx={16 + p * 38}
                        ry={12 + p * 22}
                        fill={isErupting ? '#4E5760' : '#77828C'}
                        opacity={0.78 * (1 - p * 0.82)}
                      />
                    );
                  })}

                  {/* Parabolic ballistic volcanic bombs & glowing tephra during eruption */}
                  {isErupting && sim.typeId !== 'shield' &&
                    [0, 1, 2, 3, 4, 5].map((i) => {
                      const t = (animTick * 0.95 + i * 0.17) % 1;
                      const dir = i % 2 === 0 ? -1 : 1;
                      const spread = 28 + (i % 3) * 32;
                      const bx = 300 + dir * spread * t * 1.5;
                      const by = profile.craterY - (125 + (i % 2) * 35) * t + 145 * t * t;
                      return (
                        <g key={i}>
                          <circle cx={bx} cy={by} r={3.6 - t * 1.1} fill={i % 3 === 0 ? '#363C42' : '#E55A1C'} />
                          <circle cx={bx - dir * 5} cy={by - 3} r="1.8" fill="#F59B38" opacity={0.65 * (1 - t)} />
                        </g>
                      );
                    })}

                  {/* Fast glowing pyroclastic surge cloud on explosive composite eruptions */}
                  {isErupting && sim.explosivityIndex >= 60 && (
                    <g opacity="0.82">
                      {[0, 1, 2].map((i) => {
                        const s = (animTick * 0.72 + i * 0.33) % 1;
                        return (
                          <ellipse
                            key={i}
                            cx={322 + s * 128}
                            cy={Math.min(304, profile.craterY + 12 + s * 155)}
                            rx={18 + s * 20}
                            ry={11 + s * 9}
                            fill={i === 0 ? '#E57845' : '#8A6759'}
                            opacity={0.78 * (1 - s * 0.65)}
                          />
                        );
                      })}
                    </g>
                  )}
                </g>
              )}

              {/* Volcano Mountain Body */}
              <path
                d={isCaldera ? profile.calderaOuter : profile.outer}
                fill={sim.typeId === 'shield' ? '#70777E' : sim.typeId === 'cinder' ? '#635C58' : '#5E666D'}
                stroke="#3A4046"
                strokeWidth="1.5"
                style={{ transition: 'd 350ms ease' }}
              />

              {/* Alternating internal strata lines */}
              {!isCaldera &&
                profile.strataLines.map((line, i) => (
                  <path
                    key={line}
                    d={line}
                    fill="none"
                    stroke={i % 2 === 0 ? '#8E8B82' : '#434A50'}
                    strokeWidth={sim.typeId === 'composite' ? 4 : 3}
                    opacity="0.7"
                  />
                ))}

              {/* Caldera lake fill if collapsed */}
              {isCaldera && (
                <path
                  d={`M 250 ${profile.craterY - 10} L 350 ${profile.craterY - 10} L 336 ${profile.craterY} L 264 ${profile.craterY} Z`}
                  fill="#0E6B7B"
                  opacity="0.82"
                />
              )}

              {/* Magma Chamber */}
              <ellipse
                cx="300"
                cy="365"
                rx={isCaldera ? 58 : isErupting ? 88 : 76}
                ry={isCaldera ? 18 : isErupting ? 34 : 28}
                fill="url(#magmaGrad)"
                className={!isCaldera ? 'animate-magma-chamber' : ''}
                opacity={isCaldera ? 0.35 : 0.96}
              />

              {/* Vertical Conduit */}
              {!isCaldera && (
                <rect
                  x={300 - profile.conduitWidth / 2}
                  y={profile.craterY}
                  width={profile.conduitWidth}
                  height={365 - profile.craterY}
                  fill="url(#magmaGrad)"
                />
              )}

              {/* Continuously rising gas bubbles inside conduit scaled by gas % */}
              {!isCaldera && (
                <g opacity={Math.max(0.25, gas / 100)}>
                  {Array.from({ length: Math.max(2, Math.round(gas / 18)) }).map((_, i, arr) => {
                    const p = (animTick * (0.45 + gas / 220) + i / arr.length) % 1;
                    const cy = 360 - p * (360 - profile.craterY);
                    const cx = 300 + Math.sin(p * 12 + i * 2) * (profile.conduitWidth * 0.24);
                    return (
                      <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={2 + p * 2.2}
                        fill="#FFF3D6"
                        opacity={0.85 * (1 - p * 0.4)}
                      />
                    );
                  })}
                </g>
              )}

              {/* Flowing animated Lava streams on eruption (speed reflects silica viscosity) */}
              {isErupting && !isCaldera && (
                <g fill="none" strokeLinecap="round">
                  <path d={profile.lavaFlowPathLeft} stroke={profile.lavaColor} strokeWidth={sim.typeId === 'shield' ? 9 : 6} />
                  <path d={profile.lavaFlowPathRight} stroke={profile.lavaColor} strokeWidth={sim.typeId === 'shield' ? 9 : 6} />
                  <path
                    d={profile.lavaFlowPathLeft}
                    stroke="#FFC96B"
                    strokeWidth={sim.typeId === 'shield' ? 3 : 2}
                    strokeDasharray="10 14"
                    className="animate-lava-flow"
                    style={{ animationDuration: `${0.75 + sim.viscosityScore * 0.012}s` }}
                  />
                  <path
                    d={profile.lavaFlowPathRight}
                    stroke="#FFC96B"
                    strokeWidth={sim.typeId === 'shield' ? 3 : 2}
                    strokeDasharray="10 14"
                    className="animate-lava-flow"
                    style={{ animationDuration: `${0.75 + sim.viscosityScore * 0.012}s` }}
                  />
                </g>
              )}

              {/* Crater rim lava glow */}
              {!isCaldera && (
                <ellipse
                  cx="300"
                  cy={profile.craterY}
                  rx={sim.typeId === 'shield' ? 28 : 20}
                  ry="5"
                  fill={isErupting ? '#FF8B33' : '#C8431F'}
                />
              )}

              {/* Ground surface hairline */}
              <line x1="0" y1="315" x2="600" y2="315" stroke="#2D3339" strokeWidth="1.5" />
            </svg>

            {/* Interactive anatomical hotspot buttons */}
            {VOLCANO_HOTSPOTS.map((spot) => {
              const active = spot.id === selectedHotspotId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedHotspotId(spot.id)}
                  aria-label={`اكتشف جزء ${spot.label}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0E6B7B] ${
                    active
                      ? 'bg-[#C8431F] border-white text-white scale-115 shadow-md'
                      : 'bg-white/95 border-[#171A1D] text-[#171A1D] hover:scale-110'
                  }`}
                >
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {/* Primary Action Bar directly below stage */}
          <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-[#E5E8E2]">
            <button
              type="button"
              onClick={() => {
                setIsCaldera(false);
                setIsErupting(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#C8431F] hover:bg-[#A93516] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              {isErupting ? 'الثوران جارٍ...' : 'أطلق الثوران'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsErupting(false);
                setIsCaldera((prev) => !prev);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#171A1D] bg-[#EFF1EC] hover:bg-[#E2E5DD] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowDownCircle className="w-4 h-4" aria-hidden="true" />
              {isCaldera ? 'أعد بناء القمة' : 'انهيار القمة (كالديرا)'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-[#525B63] hover:text-[#171A1D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ms-auto"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              إعادة الضبط
            </button>
          </div>
        </div>

        {/* Controls & Semantic Concept Deck (5/12) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Sliders */}
          <div className="bg-white border border-[#DDE1D9] rounded-xl p-5 space-y-5">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="silica-slider" className="font-semibold text-[#171A1D]">
                  نسبة السيليكا (تزيد اللزوجة كالغراء)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[#C8431F]" data-testid="silica-value">
                  {silica}%
                </span>
              </div>
              <input
                id="silica-slider"
                type="range"
                min={45}
                max={75}
                step={1}
                value={silica}
                onChange={(e) => {
                  setIsCaldera(false);
                  setSilica(Number(e.target.value));
                }}
                className="atlas-slider"
              />
              <div className="flex justify-between text-xs text-[#525B63] mt-1">
                <span>
                  <span dir="ltr" className="font-mono tabular-nums inline-block">&lt;50%</span> بازلتية
                </span>
                <span>
                  <span dir="ltr" className="font-mono tabular-nums inline-block">50–60%</span> أنديزيتية
                </span>
                <span>
                  <span dir="ltr" className="font-mono tabular-nums inline-block">&gt;60%</span> ريوليتية
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <label htmlFor="gas-slider" className="font-semibold text-[#171A1D]">
                  كمية الغازات المحبوسة (مصدر الدفع)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[#C8431F]" data-testid="gas-value">
                  {gas}%
                </span>
              </div>
              <input
                id="gas-slider"
                type="range"
                min={10}
                max={95}
                step={1}
                value={gas}
                onChange={(e) => {
                  setIsCaldera(false);
                  setGas(Number(e.target.value));
                }}
                className="atlas-slider"
              />
              <div className="flex justify-between text-xs text-[#525B63] mt-1">
                <span>10% هادئ</span>
                <span>95% ضغط عالٍ</span>
              </div>
            </div>

            {/* Live computed explanation */}
            <div className="pt-4 border-t border-[#E5E8E2] space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#525B63]">نوع الصهارة</span>
                <span className="font-semibold text-[#0E6B7B]">{sim.magmaArabicName} ({sim.silicaRangeLabel})</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#525B63]">نمط الثوران</span>
                <span className="font-semibold text-[#171A1D] text-left">{sim.eruptionStyle}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#525B63]">اللزوجة</span>
                <span className="font-mono tabular-nums text-[#171A1D]">{sim.viscosityScore}/100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#525B63]">قوة الانفجار المتوقعة</span>
                <span className="font-mono tabular-nums text-[#C8431F] font-semibold">
                  {sim.explosivityIndex}/100
                </span>
              </div>
              <p className="text-[#525B63] leading-relaxed pt-1">
                <strong className="text-[#171A1D]">التشبيه الحي:</strong> {sim.analogy}
              </p>
              <p className="text-xs text-[#525B63]">
                <strong className="text-[#171A1D]">مثال واقعي:</strong> {sim.realWorldExample}
              </p>
            </div>
          </div>

          {/* Selected Anatomy Hotspot Meaning Panel */}
          <div className="bg-white border border-[#DDE1D9] rounded-xl p-5 flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <p className="text-xs text-[#0E6B7B] font-semibold">
                معنى الجزء المختار · انقر أي نقطة على الرسم
              </p>
              <h4 className="text-lg font-bold text-[#171A1D]" data-testid="hotspot-title">
                {selectedHotspot.label}
              </h4>
              <p className="text-sm text-[#171A1D] leading-relaxed">
                <strong className="text-[#525B63]">لماذا سُمّي هكذا؟</strong> {selectedHotspot.etymology}
              </p>
              <p className="text-sm text-[#525B63] leading-relaxed">
                <strong className="text-[#171A1D]">دوره العملي:</strong> {selectedHotspot.role}
              </p>
            </div>
            <p className="text-xs text-[#525B63] pt-3 border-t border-[#E5E8E2]">
              <strong className="text-[#171A1D]">مثال مقرّب:</strong> {selectedHotspot.analogy}
            </p>
          </div>
        </div>
      </div>

      {/* Generated Visual Atlas Triptych Comparing the 3 Shapes */}
      <div className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-[#171A1D]">مقارنة بصرية بين الأشكال الثلاثة وسبب التسمية</h3>
            <p className="text-sm text-[#525B63]">
              انظر إلى الانحدار مباشرة: الشكل يفضح نسبة السيليكا ونوع الثوران دون أن تحفظ سطراً واحداً.
            </p>
          </div>
        </div>

        <div className="rounded-lg overflow-hidden border border-[#E5E8E2] bg-[#F6F7F4]">
          <img
            src="/src/assets/images/volcano_shapes_triptych_1797687901813.jpg"
            alt="مقارنة بين البركان الدرعي والمخروطي والمركب الطبقي"
            referrerPolicy="no-referrer"
            className="w-full h-auto max-h-[340px] object-cover"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="space-y-1.5">
            <h4 className="font-bold text-[#171A1D]">01. المركّب (الطبقي)</h4>
            <p className="text-xs text-[#525B63]">
              سيليكا <span dir="ltr" className="font-mono tabular-nums inline-block">&gt;60%</span> ريوليتية · ثورانات عنيفة وهادئة · مثال: جبل القدر بحرة خيبر
            </p>
            <p className="text-sm text-[#525B63] leading-relaxed">
              يبني طبقات متعاقبة من قطع اللابة المتصلبة واللابة الانسيابية فيرتفع شامخاً؛ وهو الأخطر على الإنسان والبيئة.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-[#171A1D]">02. المخروطي</h4>
            <p className="text-xs text-[#525B63]">
              فتات لابة مقذوف · صغير حاد (<span dir="ltr" className="font-mono tabular-nums inline-block">≤500 m</span>) · مثال: براكين حرة الشاقة بالعيص
            </p>
            <p className="text-sm text-[#525B63] leading-relaxed">
              يقذف فتات اللابة ليتراكم مباشرة حول الفوهة فيبني كومة حادة كالقمع، وهو أصغر الأنواع الثلاثة حجماً.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-[#171A1D]">03. الدرعي</h4>
            <p className="text-xs text-[#525B63]">
              سيليكا <span dir="ltr" className="font-mono tabular-nums inline-block">&lt;50%</span> بازلتية · هادئ انسيابي · مثال: جبل عناز وحليات اللابة بحرة رهط
            </p>
            <p className="text-sm text-[#525B63] leading-relaxed">
              تشبه صهارته الزيت الساخن فينتشر لمسافات طويلة بقليل من الانحدار مثل درع المحارب، وهو الأضخم حجماً.
            </p>
          </div>
        </div>
      </div>

      {/* Explosive Pyroclastic Anatomy Reference Plate */}
      <div className="bg-white border border-[#DDE1D9] rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-center space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#C8431F]">درس 6-2 · أخطر نواتج الثوران الانفجاري</p>
              <h3 className="text-xl font-bold text-[#171A1D]">تشريح التدفق البركاني الفتاتي وسحابة الرماد</h3>
            </div>
            <div className="space-y-3 text-sm text-[#525B63] leading-relaxed">
              <p>
                <strong className="text-[#171A1D]">1. عمود الرماد والغازات:</strong> يرتفع عشرات الكيلومترات عندما تتحرر الغازات المحبوسة بضغط هائل داخل الصهارة الريوليتية اللزجة.
              </p>
              <p>
                <strong className="text-[#171A1D]">2. التدفق الفتاتي (الأشد خطراً):</strong> مزيج حارق من الغاز والرماد وقطع الصخر ينحدر بسرعة هائلة على المنحدر، كما يدمر كل ما يعترضه.
              </p>
              <p>
                <strong className="text-[#171A1D]">3. المقذوفات البركانية (القنابل):</strong> كتل لابة منصهرة تُقذف في الهواء ثم تتصلب قبل سقوطها وتبني المخاريط البركانية.
              </p>
            </div>
          </div>
          <div className="lg:col-span-6 bg-[#F6F5F0] border-t lg:border-t-0 lg:border-r border-[#DDE1D9] flex items-center justify-center overflow-hidden">
            <img
              src="/src/assets/images/pyroclastic_eruption_cutaway_1797713837006.jpg"
              alt="مقطع عرضي لثوران بركان مركّب يظهر عمود الرماد والتدفق الفتاتي والمقذوفات البركانية وطبقات المخروط"
              referrerPolicy="no-referrer"
              className="w-full h-full max-h-[340px] object-contain"
            />
          </div>
        </div>
      </div>

      {/* Full Chapter 6-1 & 6-2 Reference Modules (Hawaii Chain, Albite Curve, History, Observatory) */}
      <VolcanoDeepDive />
    </div>
  );
}
