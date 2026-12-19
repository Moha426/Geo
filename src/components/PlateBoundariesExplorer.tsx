import { useState } from 'react';
import { PLATE_BOUNDARIES } from '../data/conceptsData';

export function PlateBoundariesExplorer() {
  const [activeId, setActiveId] = useState<'divergent' | 'convergent' | 'transform' | 'hotspot'>('convergent');
  const active = PLATE_BOUNDARIES.find((p) => p.id === activeId) ?? PLATE_BOUNDARIES[1];

  return (
    <div className="bg-white border border-[#DDE1D9] rounded-xl p-5 sm:p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#525B63]">الرابط الجامع بين الدرسين · حزام النار وتوزيع الصفائح</p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#171A1D]">
            لماذا تقع البراكين والزلازل في الأماكن نفسها غالباً؟
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF1EC] rounded-lg w-fit">
          {PLATE_BOUNDARIES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveId(b.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeId === b.id ? 'bg-white text-[#171A1D] shadow-sm' : 'text-[#525B63] hover:text-[#171A1D]'
              }`}
            >
              {b.title.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Interactive cross-section SVG */}
        <div className="lg:col-span-6 rounded-lg border border-[#E5E8E2] bg-[#F6F7F4] overflow-hidden aspect-[520/210]">
          <svg viewBox="0 0 520 210" className="w-full h-full" role="img" aria-label={active.title}>
            {/* Asthenosphere / Mantle */}
            <rect x="0" y="130" width="520" height="80" fill="#DDD0C4" />

            {activeId === 'divergent' && (
              <g>
                <rect x="0" y="95" width="225" height="38" fill="#6F777E" />
                <rect x="295" y="95" width="225" height="38" fill="#6F777E" />
                <polygon points="225,133 260,90 295,133 295,210 225,210" fill="#C8431F" opacity="0.88" />
                <text x="115" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">← تبتعد</text>
                <text x="405" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">تبتعد →</text>
                <text x="260" y="74" textAnchor="middle" fill="#C8431F" fontSize="12" fontWeight="700">صهارة تصعد بهدوء</text>
              </g>
            )}

            {activeId === 'convergent' && (
              <g>
                {/* Subducting oceanic plate */}
                <polygon points="0,95 240,95 330,190 292,205 215,126 0,126" fill="#465963" />
                {/* Continental plate */}
                <polygon points="235,84 520,84 520,130 250,130" fill="#8C8B82" />
                {/* Rising magma plume to volcano */}
                <polygon points="295,152 340,56 360,84 315,156" fill="#C8431F" opacity="0.88" />
                {/* Volcano cone */}
                <polygon points="315,84 345,42 375,84" fill="#4D5459" />
                <circle cx="242" cy="112" r="5.5" fill="#0E6B7B" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="288" cy="156" r="5.5" fill="#0E6B7B" stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="110" y="115" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">صفيحة محيطية تغوص ↘</text>
                <text x="432" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">صفيحة قارية</text>
              </g>
            )}

            {activeId === 'transform' && (
              <g>
                <polygon points="30,62 245,62 215,155 0,155" fill="#7D848A" />
                <polygon points="265,62 500,62 470,155 235,155" fill="#636A70" />
                <line x1="255" y1="54" x2="225" y2="165" stroke="#0E6B7B" strokeWidth="4" />
                <text x="130" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">↑ تنزلق</text>
                <text x="370" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">تنزلق ↓</text>
                <text x="260" y="38" textAnchor="middle" fill="#0E6B7B" fontSize="12" fontWeight="700">احتكاك جانبي بدون براكين عادةً</text>
              </g>
            )}

            {activeId === 'hotspot' && (
              <g>
                <rect x="0" y="92" width="520" height="38" fill="#5D6B73" />
                {/* Fixed mantle plume */}
                <polygon points="235,210 250,92 270,92 285,210" fill="#C8431F" opacity="0.9" />
                {/* Active volcano */}
                <polygon points="225,92 260,52 295,92" fill="#494E52" />
                {/* Older eroded extinct islands moved by plate */}
                <polygon points="145,92 172,68 199,92" fill="#7A8187" />
                <polygon points="82,92 100,78 118,92" fill="#9AA1A6" />
                <text x="415" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">← حركة الصفيحة</text>
                <text x="260" y="42" textAnchor="middle" fill="#C8431F" fontSize="12" fontWeight="700">نشط فوق الشعلة</text>
                <text x="138" y="60" textAnchor="middle" fill="#525B63" fontSize="11" fontWeight="600">جزر خمدت بالابتعاد</text>
              </g>
            )}
          </svg>
        </div>

        {/* Semantic Details */}
        <div className="lg:col-span-6 space-y-3 text-sm">
          <div>
            <h4 className="text-lg font-bold text-[#171A1D]">{active.title}</h4>
            <p className="text-[#525B63]">{active.subtitle}</p>
          </div>
          <p className="text-[#171A1D] leading-relaxed">
            <strong className="text-[#C8431F]">الفهم المعنوي:</strong> {active.semanticLink}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <span className="text-xs font-semibold text-[#C8431F] block mb-1">النشاط البركاني</span>
              <p className="text-xs text-[#525B63] leading-relaxed">{active.volcanoActivity}</p>
            </div>
            <div className="bg-[#F6F7F4] rounded-lg p-3 border border-[#E5E8E2]">
              <span className="text-xs font-semibold text-[#0E6B7B] block mb-1">النشاط الزلزالي</span>
              <p className="text-xs text-[#525B63] leading-relaxed">{active.quakeActivity}</p>
            </div>
          </div>
          <p className="text-xs text-[#525B63] pt-1">
            <strong className="text-[#171A1D]">مثال عالمي:</strong> {active.realExample}
          </p>
        </div>
      </div>
    </div>
  );
}
