import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

type WaveKind = 'P' | 'S' | 'L';
type MediumKind = 'solid' | 'liquid-core';

const WAVE_META: Record<
  WaveKind,
  {
    title: string;
    english: string;
    speed: string;
    motion: string;
    analogy: string;
    mediumNote: string;
    color: string;
    softBg: string;
  }
> = {
  P: {
    title: 'الموجة الأولية (P)',
    english: 'Primary · Compressional',
    speed: '6 – 8 كم/ث (الأسرع)',
    motion: 'انضغاط وتمدد باتجاه انتشار الموجة نفسه (أمام ↔ خلف).',
    analogy: 'مثل دفع نابض معدني مرن: تندفع الحلقات متراصة ثم تتباعد.',
    mediumNote: 'تخترق الصلب والسائل والغاز؛ لكنها تتباطأ وتنكسر داخل اللب الخارجي السائل.',
    color: '#0E6B7B',
    softBg: '#E8F3F5',
  },
  S: {
    title: 'الموجة الثانوية (S)',
    english: 'Secondary · Shear',
    speed: '3.5 – 4.5 كم/ث',
    motion: 'قصّ وتذبذب عمودي/جانبي متعامد مع اتجاه انتشار الموجة (أعلى ↕ أسفل).',
    analogy: 'مثل هزّ طرف حبل مشدود للأعلى والأسفل فتصنع موجات عرضية.',
    mediumNote: 'تنتقل في الأجسام الصلبة فقط! تتوقف تماماً أمام السائل (اللب الخارجي).',
    color: '#C8431F',
    softBg: '#FBECE8',
  },
  L: {
    title: 'الموجة السطحية (L)',
    english: 'Surface · Love & Rayleigh',
    speed: '2 – 3.5 كم/ث (الأبطأ)',
    motion: 'تدحرج وتموّج إهليلجي على السطح يضعف كلما تعمقنا في الصخر.',
    analogy: 'مثل أمواج البحر التي ترفع القارب وتديره؛ لذا هي الأشد تدميراً للمباني.',
    mediumNote: 'تنتشر على القشرة السطحية للأرض فقط وتُحدث أوسع اهتزاز للإنشاءات.',
    color: '#242A30',
    softBg: '#EFF1EC',
  },
};

export function WaveMotionSimulator() {
  const [waveType, setWaveType] = useState<WaveKind>('P');
  const [medium, setMedium] = useState<MediumKind>('solid');
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<number>(0);
  const [inView, setInView] = useState(true);

  const meta = WAVE_META[waveType];

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isPlaying && inView && !prefersReduced) {
        phaseRef.current += dt * speed * (waveType === 'P' ? 4.4 : waveType === 'S' ? 3.2 : 2.6);
      }
      const phase = phaseRef.current;

      const W = canvas.width;
      const H = canvas.height;
      const padX = 36;
      const topY = waveType === 'L' ? 68 : 42;
      const bottomY = H - 30;
      const gridH = bottomY - topY;
      const cols = 22;
      const rows = waveType === 'L' ? 6 : 7;
      const cellW = (W - padX * 2) / (cols - 1);
      const cellH = gridH / (rows - 1);
      const boundaryX = W * 0.56;

      ctx.clearRect(0, 0, W, H);

      // Clean warm canvas background
      ctx.fillStyle = '#F6F7F4';
      ctx.fillRect(0, 0, W, H);

      // If liquid outer-core barrier is enabled for P or S
      if (medium === 'liquid-core' && waveType !== 'L') {
        ctx.fillStyle = 'rgba(200, 67, 31, 0.08)';
        ctx.fillRect(boundaryX, 0, W - boundaryX, H);

        ctx.strokeStyle = '#C8431F';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(boundaryX, 12);
        ctx.lineTo(boundaryX, H - 12);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#525B63';
        ctx.font = '600 12px "IBM Plex Sans Arabic", "Cairo", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('وسط صلب (وشاح)', (padX + boundaryX) / 2, 22);
        ctx.fillStyle = '#C8431F';
        ctx.fillText(
          waveType === 'S' ? 'وسط سائل (تتوقف S هنا!)' : 'وسط سائل (تتباطأ P وتستمر)',
          (boundaryX + W - 16) / 2,
          22
        );
      } else {
        ctx.fillStyle = '#525B63';
        ctx.font = '600 12px "IBM Plex Sans Arabic", "Cairo", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          waveType === 'L'
            ? 'اتجاه انتشار الموجة السطحية على القشرة ←'
            : 'اتجاه انتشار الطاقة عبر الصخر ←',
          W / 2,
          22
        );
      }

      // Ground horizon line for surface waves
      if (waveType === 'L') {
        ctx.strokeStyle = '#A9B0A6';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, topY - 4);
        ctx.lineTo(W - 16, topY - 4);
        ctx.stroke();
      }

      // Compute particle positions
      const pts: Array<{ x: number; y: number; intensity: number }>[] = [];
      for (let r = 0; r < rows; r++) {
        const rowPts: Array<{ x: number; y: number; intensity: number }> = [];
        const depthRatio = r / (rows - 1);
        for (let c = 0; c < cols; c++) {
          const baseX = padX + c * cellW;
          const baseY = topY + r * cellH;
          const inLiquid = medium === 'liquid-core' && waveType !== 'L' && baseX >= boundaryX;

          let dx = 0;
          let dy = 0;
          let intensity = 0;

          if (waveType === 'P') {
            const k = inLiquid ? 0.56 : 0.34;
            const localPhase = phase - (baseX - padX) * (inLiquid ? 0.032 : 0.022);
            const amp = inLiquid ? 7.5 : 11.5;
            dx = Math.sin(localPhase + k * 0.2) * amp;
            intensity = Math.max(0, Math.cos(localPhase + k * 0.2));
          } else if (waveType === 'S') {
            if (!inLiquid) {
              const localPhase = phase - (baseX - padX) * 0.024;
              const edgeFade =
                medium === 'liquid-core'
                  ? Math.max(0, Math.min(1, (boundaryX - baseX) / 48))
                  : 1;
              const amp = 14.5 * edgeFade;
              dy = Math.sin(localPhase) * amp;
              intensity = Math.abs(Math.sin(localPhase)) * edgeFade;
            }
          } else {
            // Surface elliptical retrograde wave strongest at top surface
            const decay = Math.exp(-depthRatio * 2.1);
            const localPhase = phase - (baseX - padX) * 0.026;
            dx = -Math.sin(localPhase) * 10 * decay;
            dy = Math.cos(localPhase) * 13 * decay;
            intensity = decay * (0.5 + 0.5 * Math.cos(localPhase));
          }

          rowPts.push({ x: baseX + dx, y: baseY + dy, intensity });
        }
        pts.push(rowPts);
      }

      // Draw faint elastic mesh connecting particles
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        ctx.strokeStyle =
          waveType === 'P'
            ? 'rgba(14, 107, 123, 0.22)'
            : waveType === 'S'
              ? 'rgba(200, 67, 31, 0.22)'
              : 'rgba(36, 42, 48, 0.22)';
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = pts[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      for (let c = 0; c < cols; c++) {
        ctx.strokeStyle = 'rgba(82, 91, 99, 0.14)';
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = pts[r][c];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Highlighted vertical/compression band for P-wave to make pulse unmistakable
      if (waveType === 'P') {
        for (let c = 0; c < cols; c++) {
          const pMid = pts[Math.floor(rows / 2)][c];
          if (pMid.intensity > 0.65) {
            ctx.fillStyle = `rgba(14, 107, 123, ${(pMid.intensity - 0.65) * 0.28})`;
            ctx.fillRect(pMid.x - 10, topY - 8, 20, gridH + 16);
          }
        }
      }

      // Highlighted single reference particle & its orbit/arrow so students see real motion
      const refCol = 6;
      const refRow = waveType === 'L' ? 0 : 3;
      const refBaseX = padX + refCol * cellW;
      const refBaseY = topY + refRow * cellH;
      const refPt = pts[refRow][refCol];

      // Draw tiny guide path under the reference particle
      ctx.strokeStyle = 'rgba(200, 67, 31, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (waveType === 'P') {
        ctx.moveTo(refBaseX - 13, refBaseY);
        ctx.lineTo(refBaseX + 13, refBaseY);
      } else if (waveType === 'S') {
        ctx.moveTo(refBaseX, refBaseY - 16);
        ctx.lineTo(refBaseX, refBaseY + 16);
      } else {
        ctx.ellipse(refBaseX, refBaseY, 10, 13, 0, 0, Math.PI * 2);
      }
      ctx.stroke();

      // Draw all rock particles
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = pts[r][c];
          const isRef = r === refRow && c === refCol;
          const baseRadius = isRef ? 6.5 : 3.1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, baseRadius, 0, Math.PI * 2);

          if (isRef) {
            ctx.fillStyle = '#C8431F';
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            const baseColor =
              waveType === 'P'
                ? p.intensity > 0.5
                  ? '#0E6B7B'
                  : '#6C98A0'
                : waveType === 'S'
                  ? p.intensity > 0.35
                    ? '#C8431F'
                    : '#A67A70'
                  : r === 0
                    ? '#171A1D'
                    : '#5C646B';
            ctx.fillStyle = baseColor;
            ctx.fill();
          }
        }
      }

      // On surface wave L, draw a minimalist swaying building sitting right on the rolling ground!
      if (waveType === 'L') {
        const bCol = 13;
        const groundPt = pts[0][bCol];
        const prevPt = pts[0][bCol - 1];
        const nextPt = pts[0][bCol + 1];
        const slopeAngle = Math.atan2(nextPt.y - prevPt.y, nextPt.x - prevPt.x);

        ctx.save();
        ctx.translate(groundPt.x, groundPt.y - 3);
        ctx.rotate(slopeAngle * 1.45);
        // Building tower
        ctx.fillStyle = '#242A30';
        ctx.fillRect(-13, -44, 26, 44);
        // Windows
        ctx.fillStyle = '#F6F7F4';
        for (let wy = -38; wy <= -14; wy += 12) {
          ctx.fillRect(-8, wy, 6, 7);
          ctx.fillRect(2, wy, 6, 7);
        }
        ctx.restore();
      }

      // Bottom legend text
      ctx.fillStyle = '#525B63';
      ctx.font = '500 11px "IBM Plex Sans Arabic", "Cairo", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('● النقطة الحمراء توضّح مسار جزيء صخر واحد أثناء مرور الموجة', W - 20, H - 10);

      // Update label for refPt subtly
      if (isPlaying && inView && !prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        // Keep one clean static frame rendered
        void refPt;
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [waveType, medium, isPlaying, inView, speed]);

  return (
    <div ref={wrapperRef} className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#525B63]">
            محاكاة فيزيائية حيّة · شاهد جزيئات الصخر وهي تهتز فعلياً
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
            كيف تختلف حركة الموجات الثلاث داخل الأرض؟
          </h3>
        </div>

        {/* Wave Type Selector */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg w-fit">
          {(['P', 'S', 'L'] as WaveKind[]).map((k) => {
            const active = waveType === k;
            const activeText =
              k === 'P' ? 'text-[#0E6B7B]' : k === 'S' ? 'text-[#C8431F]' : 'text-[#171A1D]';
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setWaveType(k);
                  if (k === 'L') setMedium('solid');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? `bg-white ${activeText} shadow-sm` : 'text-[#525B63] hover:text-[#171A1D]'
                }`}
              >
                {k === 'P' ? 'الأولية (P)' : k === 'S' ? 'الثانوية (S)' : 'السطحية (L)'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Canvas Stage */}
      <div className="rounded-lg border border-[#E5E8E2] overflow-hidden bg-[#F6F7F4]">
        <canvas
          ref={canvasRef}
          width={760}
          height={240}
          className="w-full h-[210px] sm:h-[240px] block"
          aria-label={`محاكاة حركة ${meta.title}`}
        />
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#171A1D] hover:bg-[#2F353C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
            {isPlaying ? 'إيقاف مؤقت' : 'تشغيل الحركة'}
          </button>

          <button
            type="button"
            onClick={() => {
              phaseRef.current = 0;
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#525B63] bg-[#EFF1EC] hover:text-[#171A1D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            إعادة
          </button>

          {/* Speed toggle */}
          <div className="flex items-center gap-1 p-0.5 bg-[#EFF1EC] rounded-lg">
            {[
              [0.5, 'بطيء'],
              [1, 'عادي'],
              [1.8, 'سريع'],
            ].map(([val, lbl]) => (
              <button
                key={String(val)}
                type="button"
                onClick={() => setSpeed(Number(val))}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  speed === val ? 'bg-white text-[#171A1D] font-semibold shadow-sm' : 'text-[#525B63]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Solid vs Liquid core test */}
        {waveType !== 'L' && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#525B63] font-medium">اختبار الوسط:</span>
            <div className="flex items-center gap-1 p-0.5 bg-[#EFF1EC] rounded-lg">
              <button
                type="button"
                onClick={() => setMedium('solid')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  medium === 'solid' ? 'bg-white text-[#171A1D] font-semibold shadow-sm' : 'text-[#525B63]'
                }`}
              >
                صخر صلب فقط
              </button>
              <button
                type="button"
                onClick={() => setMedium('liquid-core')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  medium === 'liquid-core' ? 'bg-white text-[#C8431F] font-semibold shadow-sm' : 'text-[#525B63]'
                }`}
              >
                اصطدام بسائل (اللب الخارجي)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Organized Bite-Sized Description Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#E5E8E2] text-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: meta.color }} />
            <h4 className="font-bold text-[#171A1D]">{meta.title}</h4>
          </div>
          <p className="text-xs font-mono text-[#525B63]" dir="ltr">{meta.english}</p>
          <p className="text-xs font-semibold text-[#171A1D] pt-1">السرعة: {meta.speed}</p>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#525B63] block">كيف تهتز الجزيئات؟</span>
          <p className="text-xs sm:text-sm text-[#171A1D] leading-relaxed">{meta.motion}</p>
          <p className="text-xs text-[#525B63] leading-relaxed">{meta.analogy}</p>
        </div>

        <div className="space-y-1 rounded-lg p-3 border border-[#E5E8E2]" style={{ backgroundColor: meta.softBg }}>
          <span className="text-xs font-semibold block" style={{ color: meta.color }}>
            ماذا يحدث عند الأوساط المختلفة؟
          </span>
          <p className="text-xs text-[#171A1D] leading-relaxed">{meta.mediumNote}</p>
        </div>
      </div>
    </div>
  );
}
