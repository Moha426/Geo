export type VolcanoTypeId = 'shield' | 'cinder' | 'composite';
export type MagmaTypeId = 'basaltic' | 'andesitic' | 'rhyolitic';

export interface VolcanoSimulationResult {
  typeId: VolcanoTypeId;
  magmaId: MagmaTypeId;
  magmaArabicName: string;
  arabicName: string;
  englishName: string;
  silicaRangeLabel: string;
  viscosityScore: number; // 0 to 100
  viscosityLabel: string;
  eruptionStyle: string;
  explosivityIndex: number; // 0 to 100
  plumeHeightKm: number;
  slopeDegrees: number;
  lavaSpeedLabel: string;
  realWorldExample: string;
  analogy: string;
}

/**
 * Classifies magma & volcano morphology strictly aligned with the Saudi Earth Science
 * textbook (الفصل 6، ص 187–191):
 * - Basaltic magma (<50% silica): lowest viscosity -> Shield volcano (gentle effusive eruption)
 * - Andesitic magma (50%–60% silica): intermediate viscosity -> Cinder / medium explosive
 * - Rhyolitic magma (>60% silica): highest viscosity -> Composite / violently explosive
 */
export function simulateVolcano(silicaPercent: number, gasPercent: number): VolcanoSimulationResult {
  const silica = clamp(silicaPercent, 45, 75);
  const gas = clamp(gasPercent, 10, 95);

  const silicaNorm = (silica - 45) / 30; // 0..1
  const gasNorm = (gas - 10) / 85; // 0..1

  const viscosityScore = Math.round(clamp(12 + silicaNorm * 85, 0, 100));
  const explosivityIndex = Math.round(clamp((silicaNorm * 0.62 + gasNorm * 0.38) * 100, 5, 100));

  let magmaId: MagmaTypeId;
  let magmaArabicName: string;
  let silicaRangeLabel: string;
  if (silica < 50) {
    magmaId = 'basaltic';
    magmaArabicName = 'صهارة بازلتية';
    silicaRangeLabel = 'أقل من 50%';
  } else if (silica <= 60) {
    magmaId = 'andesitic';
    magmaArabicName = 'صهارة أنديزيتية';
    silicaRangeLabel = '50% – 60%';
  } else {
    magmaId = 'rhyolitic';
    magmaArabicName = 'صهارة ريوليتية';
    silicaRangeLabel = 'أكثر من 60%';
  }

  let typeId: VolcanoTypeId;
  if (silica < 50) {
    typeId = gas > 76 ? 'cinder' : 'shield';
  } else if (silica <= 60) {
    typeId = gas > 72 ? 'composite' : 'cinder';
  } else {
    typeId = 'composite';
  }

  if (typeId === 'shield') {
    return {
      typeId,
      magmaId,
      magmaArabicName,
      silicaRangeLabel,
      arabicName: 'بركان درعي',
      englishName: 'Shield Volcano',
      viscosityScore,
      viscosityLabel: 'منخفضة (مائعة كالماء/العسل الساخن)',
      eruptionStyle: 'ثوران انسيابي هادئ دون انفجارات',
      explosivityIndex,
      plumeHeightKm: Number((0.8 + gasNorm * 2.5).toFixed(1)),
      slopeDegrees: Math.round(3 + silicaNorm * 9),
      lavaSpeedLabel: 'سريعة الجريان وتمتد لمسافات طويلة',
      realWorldExample: 'جبل عناز في حرة عويرض، وبركان حليات اللابة (جبل الملساء 654هـ) بحرة رهط، وبركان كيلاوي في هاواي',
      analogy: 'مثل سكب العسل الساخن أو الزيت على طبق: ينبسط بعيداً فيصنع شكلاً عريضاً ومنخفضاً يشبه درع المحارب.',
    };
  }

  if (typeId === 'cinder') {
    return {
      typeId,
      magmaId,
      magmaArabicName,
      silicaRangeLabel,
      arabicName: 'بركان مخروطي',
      englishName: 'Cinder Cone',
      viscosityScore,
      viscosityLabel: 'متوسطة (تتفتت بفعل الغازات عند القذف)',
      eruptionStyle: 'ثوران عنيف يقذف فتات اللابة ليتراكم حول الفوهة',
      explosivityIndex,
      plumeHeightKm: Number((2.5 + gasNorm * 6.5).toFixed(1)),
      slopeDegrees: Math.round(28 + gasNorm * 6),
      lavaSpeedLabel: 'صغير الحجم (ارتفاعه ≤ 500 م عادةً) وتتصلب مقذوفاته سريعاً في الهواء',
      realWorldExample: 'براكين حرة الشاقة بالقرب من مدينة العيص، وبركان تامبورا في إندونيسيا (للصهارة الأنديزيتية)',
      analogy: 'مثل نافورة رمل جاف تنقذف للأعلى ثم تتساقط مباشرة حول الفتحة فتصنع كومة حادة تشبه القمع أو المخروط.',
    };
  }

  return {
    typeId,
    magmaId,
    magmaArabicName,
    silicaRangeLabel,
    arabicName: 'بركان مركّب',
    englishName: 'Composite Volcano',
    viscosityScore,
    viscosityLabel: 'عالية جداً (ثقيلة ولزجة تحبس الغازات)',
    eruptionStyle: 'ثورانات عنيفة متعاقبة مع ثورانات هادئة',
    explosivityIndex,
    plumeHeightKm: Number((10 + (silicaNorm * 0.5 + gasNorm * 0.5) * 30).toFixed(1)),
    slopeDegrees: Math.round(26 + silicaNorm * 11),
    lavaSpeedLabel: 'بطيئة جداً وتسد القناة فتحبس الغازات حتى تنفجر (الرماد قد يصل 40 كم)',
    realWorldExample: 'بركان جبل القدر في حرة خيبر شمال المدينة المنورة، وجبل حرة شامة، وسانت هيلين، وفيزوف',
    analogy: 'مثل رجّ قنينة مشروب غازي مسدودة بعجينة ثقيلة: يتراكم الضغط بالداخل ثم ينفجر الرماد والصخور بقوة.',
  };
}

export type FaultMode = 'normal' | 'reverse' | 'strike-slip';

export interface FaultModeInfo {
  id: FaultMode;
  name: string;
  stressName: string;
  boundaryType: string;
  semanticMeaning: string;
  movementSummary: string;
  example: string;
  analogy: string;
}

export const FAULT_MODES: Record<FaultMode, FaultModeInfo> = {
  normal: {
    id: 'normal',
    name: 'فالق عادي',
    stressName: 'قوى شدّ (تباعد)',
    boundaryType: 'حدود متباعدة',
    semanticMeaning: 'سُمّي «عادياً» لأن الجاذبية تعمل في اتجاهه الطبيعي: الكتلة العلوية (الجدار المعلّق) تنزلق للأسفل كما هو متوقع من ثقلها.',
    movementSummary: 'تنزلق الكتلة فوق مستوى الصدع نحو الأسفل فتتمدد القشرة الأرضية.',
    example: 'الصدوع المصاحبة لتكوّن البحر الأحمر قبل 25 مليون سنة وحرات غرب المملكة.',
    analogy: 'مثل سحب قطعتي كعك عن بعضهما: الطرف المائل يزلق تلقائياً للأسفل بفعل الجاذبية.',
  },
  reverse: {
    id: 'reverse',
    name: 'فالق عكسي',
    stressName: 'قوى ضغط (تقارب)',
    boundaryType: 'حدود متقاربة (نطاقات طرح)',
    semanticMeaning: 'سُمّي «عكسياً» لأنه يعاكس الجاذبية: الكتلة العلوية تُدفع للأعلى رغم ثقلها بسبب الضغط الهائل.',
    movementSummary: 'ترتفع الكتلة فوق مستوى الصدع نحو الأعلى فتنكمش القشرة وتقع فيها الزلازل العميقة (300–700 كم).',
    example: 'نطاقات الطرح في حزام المحيط الهادئ والبحر المتوسط وجبال الأنديز.',
    analogy: 'مثل ضغط كتابين من الجانبين نحو الوسط حتى يركب أحدهما فوق الآخر صاعداً.',
  },
  'strike-slip': {
    id: 'strike-slip',
    name: 'فالق انزلاقي جانبي',
    stressName: 'قوى قصّ (احتكاك جانبي)',
    boundaryType: 'حدود تحويلية',
    semanticMeaning: 'سُمّي «انزلاقياً جانبياً» لأن الكتلتين لا تصعدان ولا تهبطان، بل تنزلقان بموازاة بعضهما أفقياً.',
    movementSummary: 'حركة أفقية متعاكسة تتراكم فيها الجهود على السطوح الخشنة ثم تنطلق فجأة كزلزال.',
    example: 'صدع سان أندرياس في كاليفورنيا، وصدع الأناضول في تركيا (زلزال 6/2/2023 بقوة 7.8).',
    analogy: 'مثل احتكاك كتلتين خشبيتين مغطاتين بورق الصنفرة (مثال الكتاب ص 196): تعلقان لحظة ثم تنطلقان بهزّة.',
  },
};

export interface SeismicWaveArrival {
  pTimeSec: number;
  sTimeSec: number;
  surfaceTimeSec: number;
  spLagSec: number;
}

/**
 * Computes arrival times for P (8.0 km/s), S (4.5 km/s), and Surface waves (3.4 km/s)
 * given epicenter distance in km.
 */
export function computeWaveArrivals(distanceKm: number): SeismicWaveArrival {
  const d = clamp(distanceKm, 20, 4500);
  const pSpeed = 8.0;
  const sSpeed = 4.5;
  const lSpeed = 3.4;

  const pTimeSec = Number((d / pSpeed).toFixed(1));
  const sTimeSec = Number((d / sSpeed).toFixed(1));
  const surfaceTimeSec = Number((d / lSpeed).toFixed(1));
  const spLagSec = Number((sTimeSec - pTimeSec).toFixed(1));

  return { pTimeSec, sTimeSec, surfaceTimeSec, spLagSec };
}

/**
 * Inverse calculation: estimate distance (km) from observed S-P time lag (seconds).
 */
export function estimateDistanceFromLag(spLagSec: number): number {
  const lag = Math.max(0, spLagSec);
  const factor = (8.0 * 4.5) / (8.0 - 4.5); // ≈ 10.2857 km/s
  return Math.round(lag * factor);
}

/**
 * Logarithmic Richter magnitude amplitude ratio: 10^(m2 - m1)
 * Textbook p. 204: +1 magnitude = 10x amplitude.
 */
export function calculateAmplitudeRatio(baseMag: number, compareMag: number): number {
  return Number(Math.pow(10, compareMag - baseMag).toFixed(1));
}

/**
 * Energy release ratio aligned with the Saudi textbook (ص 204):
 * Uses 32× per whole magnitude step (exact Gutenberg-Richter is 10^(1.5) ≈ 31.62).
 */
export function calculateEnergyRatio(baseMag: number, compareMag: number): number {
  const ratio = Math.pow(32, compareMag - baseMag);
  if (ratio >= 100) {
    return Math.round(ratio);
  }
  return Number(ratio.toFixed(1));
}

export interface MercalliLevel {
  roman: string;
  num: number;
  description: string;
}

/** Exact Modified Mercalli scale table (الجدول 6-2، ص 205 من الكتاب) */
export const MERCALLI_SCALE: MercalliLevel[] = [
  { num: 1, roman: 'I', description: 'لا يمكن الإحساس به إلا تحت ظروف غير عادية.' },
  { num: 2, roman: 'II', description: 'يشعر به عدد قليل من الأشخاص، يمكن أن تهتز بعض الأجسام المعلقة.' },
  { num: 3, roman: 'III', description: 'يشعر به الناس داخل البيوت، ينتج عنه اهتزازات كالتي تنتج عن حركة شاحنة ضخمة قريبة.' },
  { num: 4, roman: 'IV', description: 'يشعر به كثير من الناس داخل البيوت وقليل من خارجها. ويهتز زجاج النوافذ والأواني والسيارات الواقفة بصورة ملحوظة.' },
  { num: 5, roman: 'V', description: 'يشعر به معظم الناس، يتكسر بعض الزجاج والأواني.' },
  { num: 6, roman: 'VI', description: 'يشعر به جميع الناس، يتحرك الأثاث، قد تتضرر بعض المآذن.' },
  { num: 7, roman: 'VII', description: 'يهرب جميع الناس من المباني، وقد تتضرر المباني الضعيفة بصورة كبيرة ولكن المباني القوية قد تصاب بأضرار خفيفة.' },
  { num: 8, roman: 'VIII', description: 'تسقط المآذن، ينقلب الأثاث الثقيل داخل البيوت، قد تتهدم المباني العادية بصورة جزئية.' },
  { num: 9, roman: 'IX', description: 'تدمير عام للمباني، تتحرك المباني عن أساساتها، تتشقق الأرض، تتكسر أنابيب المياه.' },
  { num: 10, roman: 'X', description: 'تدمير معظم المباني العادية والطرق المعبدة، تحدث انزلاقات أرضية، تنحني السكك الحديدية والأسوار.' },
  { num: 11, roman: 'XI', description: 'قلة من المباني تبقى قائمة، تتهدم الجسور، تتقطع السكك الحديدية والأسوار، وتتشكل شقوق كبيرة في الأرض.' },
  { num: 12, roman: 'XII', description: 'دمار شامل، تقذف الأجسام في الهواء.' },
];

export interface RichterDescription {
  magnitude: number;
  label: string;
  effect: string;
}

export function describeMagnitude(magnitude: number): RichterDescription {
  const m = clamp(magnitude, 2, 9);
  if (m < 3.5) {
    return { magnitude: m, label: 'ضعيف جداً', effect: 'ترصده الأجهزة فقط ونادراً ما يشعر به الناس.' };
  }
  if (m < 5) {
    return { magnitude: m, label: 'خفيف', effect: 'تهتز المصابيح والأجسام المعلقة وقد يشعر به السكان داخل المباني.' };
  }
  if (m < 6) {
    return { magnitude: m, label: 'متوسط', effect: 'قد يسبب أضراراً طفيفة في المباني الضعيفة، وقد تكون أشد إذا كان ضحلاً.' };
  }
  if (m < 7) {
    return { magnitude: m, label: 'قوي', effect: 'أضرار ملحوظة في مناطق سكنية واسعة خاصة المباني متوسطة الارتفاع (5–15 طابقاً).' };
  }
  if (m < 8) {
    return { magnitude: m, label: 'كبير', effect: 'دمار واسع للبنية التحتية مثل زلزال باكستان 7.6 (2005) وتركيا 7.8 (2023).' };
  }
  return { magnitude: m, label: 'عنيف جداً / كارثي', effect: 'تدمير شامل مع خطر تسونامي إن كان تحت البحر (مثل اليابان 2011 بقوة 8.9).' };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function formatArabicNumber(value: number): string {
  return value.toLocaleString('en-US');
}
