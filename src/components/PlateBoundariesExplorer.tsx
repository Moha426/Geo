import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { PLATE_BOUNDARIES } from '../data/conceptsData';

export function PlateBoundariesExplorer() {
  const [activeId, setActiveId] = useState<'divergent' | 'convergent' | 'transform' | 'hotspot'>('convergent');
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [tick, setTick] = useState(0);

  const active = PLATE_BOUNDARIES.find((p) => p.id === activeId) ?? PLATE_BOUNDARIES[1];
  const tickRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || !inView || prefersReduced) return;

    let rafId = 0;
    let last = performance.now();
    let emitAccum = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tickRef.current = (tickRef.current + dt * speed) % 1000;
      emitAccum += dt;
      if (emitAccum >= 0.04) {
        emitAccum = 0;
        setTick(tickRef.current);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, inView, speed]);

  // Cyclic animation parameters (0..1)
  const driftFast = (tick * 0.42) % 1;
  const subductCycle = (tick * 0.28) % 1;
  const transformSlide = Math.sin(tick * 1.45) * 14;
  const frictionFlash = Math.abs(Math.cos(tick * 2.9)) > 0.86;
  const magmaPulse = 0.82 + Math.sin(tick * 3.1) * 0.16;

  return (
    <div ref={containerRef} className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#525B63]">
            الرابط الجامع بين الدرسين · حزام النار وتوزيع الصفائح
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
            لماذا تقع البراكين والزلازل في الأماكن نفسها غالباً؟
          </h3>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg w-fit shrink-0">
          {PLATE_BOUNDARIES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveId(b.id)}
              className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeId === b.id ? 'bg-white text-[#171A1D] shadow-sm' : 'text-[#525B63] hover:text-[#171A1D]'
              }`}
            >
              {b.title.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Animated Cross-Section SVG */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div
            dir="ltr"
            className="rounded-lg border border-[#E5E8E2] bg-[#F6F7F4] overflow-hidden aspect-[520/240]"
          >
            <svg viewBox="0 0 520 240" className="w-full h-full" role="img" aria-label={active.title}>
              <defs>
                <linearGradient id="mantleGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E6D5C5" />
                  <stop offset="100%" stopColor="#CFAF96" />
                </linearGradient>
                <linearGradient id="magmaUpGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#A62912" />
                  <stop offset="65%" stopColor="#D9481E" />
                  <stop offset="100%" stopColor="#F58220" />
                </linearGradient>
                <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1B8294" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#0E6B7B" stopOpacity="0.88" />
                </linearGradient>
              </defs>

              {/* Sky */}
              <rect x="0" y="0" width="520" height="105" fill="#EEF1EC" />
              {/* Asthenosphere / Mantle */}
              <rect x="0" y="132" width="520" height="108" fill="url(#mantleGrad)" />

              {/* Animated Convection Current Loops in Mantle */}
              {activeId !== 'transform' && (
                <g fill="none" stroke="#B46842" strokeWidth="1.8" strokeDasharray="7 5" opacity="0.58">
                  <path
                    d="M 70 218 C 45 190 75 152 155 154 C 210 155 215 215 150 220 Z"
                    className={isPlaying ? 'animate-convection' : ''}
                  />
                  <path
                    d="M 450 218 C 475 190 445 152 365 154 C 310 155 305 215 370 220 Z"
                    className={isPlaying ? 'animate-convection' : ''}
                    style={{ animationDirection: 'reverse' }}
                  />
                </g>
              )}

              {/* DIVERGENT BOUNDARY */}
              {activeId === 'divergent' && (
                <g>
                  {/* Ocean Water */}
                  <rect x="0" y="72" width="520" height="36" fill="url(#oceanGrad)" />
                  {/* Subtle ocean surface ripple */}
                  <path
                    d={`M 0 74 Q 65 ${71 + Math.sin(tick * 2) * 2} 130 74 T 260 74 T 390 74 T 520 74`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    opacity="0.55"
                  />

                  {/* Left Oceanic Plate moving left */}
                  <rect x="0" y="100" width={230 - driftFast * 10} height="34" fill="#5D6870" />
                  {/* Right Oceanic Plate moving right */}
                  <rect x={290 + driftFast * 10} y="100" width={230} height="34" fill="#5D6870" />

                  {/* New expanding oceanic crust stripes drifting away */}
                  {[0, 1, 2].map((i) => {
                    const offset = ((driftFast + i * 0.33) % 1) * 185;
                    return (
                      <g key={i} opacity={1 - offset / 220}>
                        <rect x={244 - offset} y="100" width="8" height="34" fill="#3B454C" />
                        <rect x={268 + offset} y="100" width="8" height="34" fill="#3B454C" />
                      </g>
                    );
                  })}

                  {/* Rising magma wedge at mid-ocean ridge */}
                  <polygon
                    points="222,240 238,134 260,94 282,134 298,240"
                    fill="url(#magmaUpGrad)"
                    opacity={magmaPulse}
                  />
                  {/* Rising magma bubbles */}
                  {[0, 1, 2].map((i) => {
                    const rise = (tick * 0.55 + i * 0.33) % 1;
                    return (
                      <circle
                        key={i}
                        cx={260 + Math.sin(rise * 6 + i) * 7}
                        cy={225 - rise * 125}
                        r={3.5 - rise * 1.2}
                        fill="#FFE4B5"
                        opacity={0.75 * (1 - rise)}
                      />
                    );
                  })}

                  {/* Mid-ocean ridge quake rings */}
                  <circle
                    cx="260"
                    cy="112"
                    r={6 + ((tick * 0.7) % 1) * 32}
                    fill="none"
                    stroke="#0E6B7B"
                    strokeWidth="2"
                    opacity={1 - ((tick * 0.7) % 1)}
                  />

                  <rect x="46" y="105" width="96" height="24" rx="4" fill="#242A30" opacity="0.82" />
                  <text x="94" y="121" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
                    ← تبتعد
                  </text>
                  <rect x="378" y="105" width="96" height="24" rx="4" fill="#242A30" opacity="0.82" />
                  <text x="426" y="121" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
                    تبتعد →
                  </text>
                  <rect x="192" y="42" width="136" height="22" rx="4" fill="#FFFFFF" opacity="0.94" />
                  <text x="260" y="57" textAnchor="middle" fill="#C8431F" fontSize="11.5" fontWeight="700">
                    قشرة محيطية جديدة
                  </text>
                </g>
              )}

              {/* CONVERGENT SUBDUCTION BOUNDARY */}
              {activeId === 'convergent' && (
                <g>
                  {/* Deep ocean trench water */}
                  <polygon points="0,78 265,78 250,114 0,104" fill="url(#oceanGrad)" />
                  <path
                    d={`M 0 80 Q 60 ${77 + Math.sin(tick * 2.2) * 2} 120 80 T 255 80`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    opacity="0.5"
                  />

                  {/* Subducting oceanic plate geometry */}
                  <polygon points="0,98 228,98 345,232 308,240 202,130 0,130" fill="#465963" />

                  {/* Animated moving ticks gliding along the subducting slab */}
                  {[0, 1, 2, 3, 4].map((i) => {
                    const p = (subductCycle + i * 0.2) % 1;
                    // First half horizontal, second half diving down
                    let tx: number;
                    let ty: number;
                    let rot: number;
                    if (p < 0.5) {
                      const k = p / 0.5;
                      tx = 12 + k * 204;
                      ty = 114;
                      rot = 0;
                    } else {
                      const k = (p - 0.5) / 0.5;
                      tx = 216 + k * 108;
                      ty = 114 + k * 112;
                      rot = 46;
                    }
                    return (
                      <rect
                        key={i}
                        x={tx - 7}
                        y={ty - 3}
                        width="14"
                        height="6"
                        rx="2"
                        fill="#78A0AD"
                        opacity="0.88"
                        transform={`rotate(${rot} ${tx} ${ty})`}
                      />
                    );
                  })}

                  {/* Overriding Continental Plate */}
                  <polygon points="234,84 520,84 520,134 252,134" fill="#8C8B82" />
                  <polygon points="234,84 520,84 520,96 240,96" fill="#6E6C62" />

                  {/* Rising magma droplets feeding stratovolcano */}
                  <polygon
                    points="302,188 338,134 352,84 366,84 366,134 330,192"
                    fill="url(#magmaUpGrad)"
                    opacity={magmaPulse}
                  />
                  {[0, 1, 2].map((i) => {
                    const rise = (tick * 0.5 + i * 0.33) % 1;
                    return (
                      <circle
                        key={i}
                        cx={318 + rise * 40}
                        cy={186 - rise * 130}
                        r={4.2}
                        fill="#FFE2AD"
                        opacity={0.85 * (1 - rise)}
                      />
                    );
                  })}

                  {/* Volcanic Arc Cone */}
                  <polygon points="318,84 359,36 400,84" fill="#4D5459" />
                  <polygon points="348,48 359,36 370,48" fill="#C8431F" opacity="0.9" />

                  {/* Animated puffing ash clouds drifting right */}
                  {[0, 1, 2].map((i) => {
                    const c = (tick * 0.38 + i * 0.33) % 1;
                    return (
                      <ellipse
                        key={i}
                        cx={359 + c * 52}
                        cy={30 - c * 22}
                        rx={8 + c * 16}
                        ry={5 + c * 9}
                        fill="#6F7982"
                        opacity={0.62 * (1 - c)}
                      />
                    );
                  })}

                  {/* Recurring Benioff-zone seismic focus wave rings along subduction interface */}
                  {[
                    { cx: 238, cy: 114, delay: 0 },
                    { cx: 274, cy: 152, delay: 0.45 },
                    { cx: 306, cy: 186, delay: 0.8 },
                  ].map((pt, idx) => {
                    const rp = (tick * 0.55 + pt.delay) % 1;
                    return (
                      <g key={idx}>
                        <circle
                          cx={pt.cx}
                          cy={pt.cy}
                          r={4 + rp * 26}
                          fill="none"
                          stroke="#0E6B7B"
                          strokeWidth="2"
                          opacity={0.9 * (1 - rp)}
                        />
                        <circle cx={pt.cx} cy={pt.cy} r="4.5" fill="#0E6B7B" stroke="#FFFFFF" strokeWidth="1.5" />
                      </g>
                    );
                  })}

                  {/* Non-clipping clear Arabic Labels */}
                  <rect x="16" y="102" width="166" height="22" rx="4" fill="#242A30" opacity="0.88" />
                  <text x="99" y="117" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                    صفيحة محيطية تغوص ↘
                  </text>
                  <rect x="404" y="101" width="102" height="22" rx="4" fill="#242A30" opacity="0.72" />
                  <text x="455" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                    صفيحة قارية
                  </text>
                  <rect x="174" y="50" width="90" height="20" rx="4" fill="#FFFFFF" opacity="0.92" />
                  <text x="219" y="64" textAnchor="middle" fill="#0E6B7B" fontSize="10.5" fontWeight="700">
                    أخدود محيطي
                  </text>
                </g>
              )}

              {/* TRANSFORM BOUNDARY */}
              {activeId === 'transform' && (
                <g>
                  {/* Top-down isometric shear blocks */}
                  <g transform={`translate(${transformSlide * 0.32}, ${-transformSlide})`}>
                    <polygon points="36,72 246,72 214,178 4,178" fill="#747D85" stroke="#454C52" strokeWidth="1.5" />
                    <line x1="25" y1="110" x2="233" y2="110" stroke="#A6AEB5" strokeWidth="4" strokeDasharray="8 6" />
                    <rect x="64" y="122" width="108" height="24" rx="4" fill="#242A30" opacity="0.82" />
                    <text x="118" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                      ↑ تنزلق شمالاً
                    </text>
                  </g>

                  <g transform={`translate(${-transformSlide * 0.32}, ${transformSlide})`}>
                    <polygon points="274,72 496,72 464,178 242,178" fill="#5B636A" stroke="#363C42" strokeWidth="1.5" />
                    <line x1="262" y1="110" x2="484" y2="110" stroke="#8C949C" strokeWidth="4" strokeDasharray="8 6" />
                    <rect x="330" y="122" width="108" height="24" rx="4" fill="#242A30" opacity="0.82" />
                    <text x="384" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                      تنزلق جنوباً ↓
                    </text>
                  </g>

                  {/* Shear Fault Line with pulsing friction sparks & wave rings */}
                  <line
                    x1="260"
                    y1="52"
                    x2="226"
                    y2="195"
                    stroke={frictionFlash ? '#C8431F' : '#0E6B7B'}
                    strokeWidth={frictionFlash ? 5 : 4}
                  />
                  {[0, 1].map((i) => {
                    const rp = (tick * 0.8 + i * 0.5) % 1;
                    return (
                      <circle
                        key={i}
                        cx="244"
                        cy="122"
                        r={6 + rp * 42}
                        fill="none"
                        stroke={frictionFlash ? '#C8431F' : '#0E6B7B'}
                        strokeWidth="2.2"
                        opacity={0.9 * (1 - rp)}
                      />
                    );
                  })}

                  <rect x="132" y="20" width="256" height="24" rx="4" fill="#FFFFFF" opacity="0.94" />
                  <text x="260" y="36" textAnchor="middle" fill="#0E6B7B" fontSize="11.5" fontWeight="700">
                    احتكاك وزلازل ضحلة قوية (بدون براكين غالباً)
                  </text>
                </g>
              )}

              {/* HOTSPOT BOUNDARY */}
              {activeId === 'hotspot' && (
                <g>
                  {/* Ocean Water */}
                  <rect x="0" y="76" width="520" height="32" fill="url(#oceanGrad)" />

                  {/* Fixed Mantle Plume rising straight upward */}
                  <polygon
                    points="268,240 284,104 304,104 320,240"
                    fill="url(#magmaUpGrad)"
                    opacity={magmaPulse}
                  />

                  {/* Moving Oceanic Plate gliding leftward */}
                  <rect x="0" y="102" width="520" height="34" fill="#54636C" />
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const gx = 520 - ((tick * 34 + i * 92) % 552);
                    return <rect key={i} x={gx} y="102" width="6" height="34" fill="#3C4850" opacity="0.55" />;
                  })}

                  {/* Active volcano anchored over plume */}
                  <polygon points="256,102 294,48 332,102" fill="#42484E" />
                  <polygon points="285,60 294,48 303,60" fill="#E55A1C" />
                  {[0, 1].map((i) => {
                    const c = (tick * 0.45 + i * 0.5) % 1;
                    return (
                      <ellipse
                        key={i}
                        cx={294 - c * 28}
                        cy={42 - c * 22}
                        rx={7 + c * 14}
                        ry={5 + c * 8}
                        fill="#778189"
                        opacity={0.62 * (1 - c)}
                      />
                    );
                  })}

                  {/* Drifting older extinct islands slowly sliding left and subsiding */}
                  {[0, 1, 2].map((i) => {
                    const drift = ((tick * 0.22 + i * 0.33) % 1);
                    const ix = 260 - drift * 235;
                    const ih = Math.max(10, 46 - drift * 34);
                    const iw = Math.max(16, 36 - drift * 14);
                    return (
                      <polygon
                        key={i}
                        points={`${ix - iw},102 ${ix},${102 - ih} ${ix + iw},102`}
                        fill="#7B848B"
                        opacity={1 - drift * 0.45}
                      />
                    );
                  })}

                  <rect x="372" y="107" width="128" height="22" rx="4" fill="#242A30" opacity="0.82" />
                  <text x="436" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                    ← حركة الصفيحة
                  </text>
                  <rect x="234" y="18" width="120" height="20" rx="4" fill="#FFFFFF" opacity="0.94" />
                  <text x="294" y="32" textAnchor="middle" fill="#C8431F" fontSize="10.5" fontWeight="700">
                    بركان نشط فوق الشعلة
                  </text>
                  <rect x="32" y="42" width="144" height="20" rx="4" fill="#FFFFFF" opacity="0.92" />
                  <text x="104" y="56" textAnchor="middle" fill="#525B63" fontSize="10.5" fontWeight="700">
                    جزر خمدت وابتعدت
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Animation Playback Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#171A1D] hover:bg-[#2F353C] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
                {isPlaying ? 'إيقاف الحركة' : 'تشغيل الحركة'}
              </button>

              <div className="flex items-center gap-1 p-0.5 bg-[#EFF1EC] rounded-lg">
                {[
                  [0.5, '×0.5'],
                  [1, '×1'],
                  [1.8, '×1.8'],
                ].map(([val, lbl]) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setSpeed(Number(val))}
                    className={`px-2 py-1 font-mono rounded-md transition-colors cursor-pointer ${
                      speed === val ? 'bg-white text-[#171A1D] font-semibold shadow-sm' : 'text-[#525B63]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-[#525B63]">الأسهم والخطوط المتقطعة بالأسفل تمثّل تيارات الحمل في الوشاح</span>
          </div>
        </div>

        {/* High-res Editorial Reference + Semantic Breakdown (5/12) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="rounded-lg overflow-hidden border border-[#E5E8E2] bg-[#F6F7F4]">
            <img
              src="/src/assets/images/plate_subduction_atlas_1797713833823.jpg"
              alt="لوحة علمية لمقطع غوص الصفيحة المحيطية أسفل القارية وتكوّن البركان الطبقي"
              referrerPolicy="no-referrer"
              className="w-full h-36 sm:h-40 object-cover mix-blend-multiply"
            />
          </div>

          <div className="space-y-2.5 text-sm">
            <div>
              <h4 className="text-lg font-bold text-[#171A1D]">{active.title}</h4>
              <p className="text-xs text-[#525B63]">{active.subtitle}</p>
            </div>
            <p className="text-[#171A1D] leading-relaxed">
              <strong className="text-[#C8431F]">الفهم المعنوي:</strong> {active.semanticLink}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
                <span className="text-xs font-semibold text-[#C8431F] block mb-1">النشاط البركاني</span>
                <p className="text-xs text-[#525B63] leading-relaxed">{active.volcanoActivity}</p>
              </div>
              <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
                <span className="text-xs font-semibold text-[#0E6B7B] block mb-1">النشاط الزلزالي</span>
                <p className="text-xs text-[#525B63] leading-relaxed">{active.quakeActivity}</p>
              </div>
            </div>
            <p className="text-xs text-[#525B63]">
              <strong className="text-[#171A1D]">مثال عالمي:</strong> {active.realExample}
            </p>
          </div>
        </div>
      </div>

      {/* Textbook pp. 180-181: The Two Main Volcanic Belts & 5,337-Eruption Data Lab */}
      <div className="pt-5 border-t border-[#E5E8E2] grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
        <div className="lg:col-span-6 bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-4 space-y-2.5">
          <p className="font-bold text-[#171A1D] text-sm">
            الحزامان البركانيان الرئيسان على سطح الأرض (ص 180–181)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <strong className="text-[#C8431F] block">1. حزام المحيط الهادئ (حلقة النار)</strong>
              <p className="text-[#525B63] leading-relaxed">
                أكبر أحزمة البراكين والزلازل في العالم؛ يطوّق المحيط الهادئ عند حدود التقارب (مثل بيناتوبو، كوتوباكسي، وفوجياما).
              </p>
            </div>
            <div className="space-y-1">
              <strong className="text-[#0E6B7B] block">2. حزام حوض البحر الأبيض المتوسط</strong>
              <p className="text-[#525B63] leading-relaxed">
                يفصل الصفيحة الأوراسية شمالاً عن الإفريقية والعربية جنوباً؛ يضم فيزوف وإتنا بإيطاليا وسانتوريني باليونان.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#FAFBF9] border border-[#E5E8E2] rounded-lg p-4 space-y-2.5">
          <p className="font-bold text-[#171A1D] text-sm">
            مختبر تحليل البيانات (ص 181): توزيع <span dir="ltr" className="font-mono tabular-nums">5,337</span> ثوران بركاني
          </p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white border border-[#E5E8E2] rounded-md p-2.5">
              <span className="font-bold text-[#C8431F] block">تقارب الصفائح</span>
              <span className="text-[11px] text-[#525B63] block mt-0.5">ثورانات متفجرة كثيرة (~80% من البركانية الظاهرة على اليابسة)</span>
            </div>
            <div className="bg-white border border-[#E5E8E2] rounded-md p-2.5">
              <span className="font-bold text-[#0E6B7B] block">حفر الانهدام (التباعد)</span>
              <span className="text-[11px] text-[#525B63] block mt-0.5">الأقل رصداً فوق اليابسة لكنها تنتج ثلثي لابة قيعان المحيطات!</span>
            </div>
            <div className="bg-white border border-[#E5E8E2] rounded-md p-2.5">
              <span className="font-bold text-[#171A1D] block">البقع الساخنة</span>
              <span className="text-[11px] text-[#525B63] block mt-0.5">نحو 5% فقط بعيداً عن الحدود مع إنتاج لابة بازلتية مستمر</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
