import fs from 'node:fs';
import path from 'node:path';
import {
  EXACT_WORKSHEET_LESSONS,
  WORKSHEET_PDF_AUDIT_NOTES,
  type ExactWorksheetLesson,
} from '../src/data/exactWorksheetsData.ts';
import { MERCALLI_SCALE } from '../src/utils/earthScience.ts';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatRich(text: string): string {
  // Escape first, then wrap common LTR technical/unit expressions so BiDi stays accurate
  let safe = escapeHtml(text);
  // Protect patterns like "180,000 km²", "4300 km", "500 m", "0.5°C", "1170°C", "103°–180°", "S − P = 6", "P=8د"
  safe = safe.replace(
    /(\b\d[\d,.\u2013-]*\s?(?:km²|km³|km\/h|km|mm|m|°C|%)\b|\b[PS]\s*[–-]\s*[PS]\b|\b103°[–-]1[48]0°\b|\b6\/2\/2023\b|\bP\s*=\s*8\b|\bS\s*=\s*14\b)/g,
    '<span dir="ltr" class="ltr-num">$1</span>'
  );
  return safe;
}

function renderLessonBlock(lesson: ExactWorksheetLesson, idx: number): string {
  const forceBreakBefore = lesson.id === 'l35';
  const groupColor =
    lesson.group === 'البراكين' ? '#C8431F' : lesson.group === 'الزلازل' ? '#0E6B7B' : '#171A1D';

  const itemsHtml = lesson.items
    .map(
      (qa, qIdx) => `
      <div class="qa-card">
        <div class="qa-head">
          <div class="qa-q-wrap">
            <span class="qa-num">${String(qIdx + 1).padStart(2, '0')}</span>
            <h4 class="qa-prompt">${formatRich(qa.prompt)}</h4>
          </div>
          <span class="qa-page">${escapeHtml(qa.textbookPage)}</span>
        </div>
        <div class="qa-answer">
          <strong>الإجابة المعتمدة:</strong> ${formatRich(qa.answer)}
        </div>
        ${
          qa.semanticWhy
            ? `<div class="qa-why"><strong>الفهم المعنوي (لماذا؟):</strong> ${formatRich(qa.semanticWhy)}</div>`
            : ''
        }
        ${
          qa.hasErrorFlag && qa.errorNote
            ? `<div class="qa-flag"><strong>تنبيه تصحيح:</strong> ${formatRich(qa.errorNote)}</div>`
            : ''
        }
      </div>
    `
    )
    .join('\n');

  return `
    <section class="lesson-section ${forceBreakBefore ? 'page-break-before' : ''}">
      <div class="lesson-header" style="border-bottom-color: ${groupColor}">
        <div class="lesson-meta">
          <span class="lesson-group" style="color: ${groupColor}">${escapeHtml(lesson.group)}</span>
          <span class="dot">·</span>
          <span>أوراق العمل: ${escapeHtml(lesson.worksheetPages)}</span>
          <span class="dot">·</span>
          <span>الكتاب: ${escapeHtml(lesson.textbookPages)}</span>
        </div>
        <h3 class="lesson-title">${escapeHtml(lesson.lessonTitle)}</h3>
        <div class="lesson-tip">
          <strong>الفكرة المعنوية للدرس:</strong> ${formatRich(lesson.summaryTip)}
        </div>
      </div>
      <div class="qa-list">
        ${itemsHtml}
      </div>
    </section>
  `;
}

const totalQuestions = EXACT_WORKSHEET_LESSONS.reduce((sum, l) => sum + l.items.length, 0);

const auditNotesHtml = WORKSHEET_PDF_AUDIT_NOTES.map((note, idx) => {
  const badgeColor =
    note.issueType === 'خطأ علمي/صياغي'
      ? '#C8431F'
      : note.issueType === 'خطأ رقم صفحة'
        ? '#8A5A10'
        : note.issueType === 'خطأ ترقيم/مطبعي'
          ? '#962D12'
          : '#0E6B7B';
  return `
    <div class="audit-card">
      <div class="audit-head">
        <div>
          <span class="audit-num">${String(idx + 1).padStart(2, '0')}</span>
          <strong class="audit-loc">${escapeHtml(note.location)}</strong>
        </div>
        <div class="audit-meta">
          <span style="color: ${badgeColor}; font-weight: 700;">${escapeHtml(note.issueType)}</span>
          <span class="dot">·</span>
          <span>المرجع: ${escapeHtml(note.textbookRef)}</span>
        </div>
      </div>
      <div class="audit-grid">
        <div class="audit-box wrong-box">
          <div class="box-label">ما ورد في الورقة / الكتاب</div>
          <div>${formatRich(note.worksheetText)}</div>
        </div>
        <div class="audit-box fix-box">
          <div class="box-label" style="color: #0E6B7B;">التصحيح المعتمد</div>
          <div>${formatRich(note.correction)}</div>
        </div>
      </div>
    </div>
  `;
}).join('\n');

const mercalliRowsHtml = MERCALLI_SCALE.map(
  (m) => `
    <tr>
      <td class="m-roman"><span dir="ltr">${escapeHtml(m.roman)}</span></td>
      <td class="m-num">${m.num}</td>
      <td class="m-desc">${escapeHtml(m.description)}</td>
    </tr>
  `
).join('\n');

const volcanoLessonsHtml = EXACT_WORKSHEET_LESSONS.filter((l) => l.group === 'البراكين')
  .map((l, i) => renderLessonBlock(l, i))
  .join('\n');

const quakeLessonsHtml = EXACT_WORKSHEET_LESSONS.filter((l) => l.group === 'الزلازل')
  .map((l, i) => renderLessonBlock(l, i + 10))
  .join('\n');

const hw6LessonsHtml = EXACT_WORKSHEET_LESSONS.filter((l) => l.group === 'الواجب الشامل')
  .map((l, i) => renderLessonBlock(l, i + 20))
  .join('\n');

const tocHtml = EXACT_WORKSHEET_LESSONS.map(
  (l) => `
    <div class="toc-row">
      <span class="toc-title">${escapeHtml(l.lessonTitle)}</span>
      <span class="toc-meta">ورقة ${escapeHtml(l.worksheetPages)} · كتاب ${escapeHtml(l.textbookPages)}</span>
    </div>
  `
).join('\n');

const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>حل وتصحيح أوراق عمل البراكين والزلازل</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm 13mm 14mm 13mm;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #171A1D;
      font-family: "IBM Plex Sans Arabic", "Cairo", Tahoma, Arial, sans-serif;
      font-size: 9pt;
      line-height: 1.48;
    }

    h1, h2, h3, h4 {
      font-family: "Cairo", "IBM Plex Sans Arabic", Tahoma, Arial, sans-serif;
      margin: 0;
    }

    .ltr-num {
      font-family: "IBM Plex Mono", "IBM Plex Sans Arabic", monospace;
      font-size: 0.94em;
      unicode-bidi: isolate;
      display: inline-block;
    }

    .dot {
      color: #B8C0B6;
      margin: 0 4px;
    }

    /* Cover Page */
    .cover {
      border: 1.5px solid #DDE1D9;
      background: #FAFBF9;
      border-radius: 10px;
      padding: 28px 26px 24px;
      min-height: 256mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
    }

    .cover-top-tag {
      font-size: 9pt;
      color: #525B63;
      font-weight: 600;
      padding-bottom: 10px;
      border-bottom: 1px solid #DDE1D9;
      display: flex;
      justify-content: space-between;
    }

    .cover-hero {
      padding: 34px 0 24px;
    }

    .cover-kicker {
      color: #C8431F;
      font-size: 10pt;
      font-weight: 700;
      margin-bottom: 10px;
    }

    .cover-title {
      font-size: 27pt;
      font-weight: 800;
      line-height: 1.28;
      color: #171A1D;
      margin-bottom: 14px;
    }

    .cover-sub {
      font-size: 11pt;
      color: #525B63;
      line-height: 1.7;
      max-width: 92%;
    }

    .stats-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin: 22px 0;
    }

    .stat-box {
      background: #FFFFFF;
      border: 1px solid #DDE1D9;
      border-radius: 8px;
      padding: 12px 14px;
    }

    .stat-num {
      font-family: "IBM Plex Mono", monospace;
      font-size: 20pt;
      font-weight: 700;
      color: #171A1D;
      line-height: 1.1;
    }

    .stat-label {
      font-size: 8.5pt;
      color: #525B63;
      margin-top: 4px;
    }

    .toc-box {
      background: #FFFFFF;
      border: 1px solid #DDE1D9;
      border-radius: 8px;
      padding: 14px 16px;
    }

    .toc-heading {
      font-size: 11pt;
      font-weight: 700;
      color: #171A1D;
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid #EFF1EC;
    }

    .toc-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      padding: 4px 0;
      border-bottom: 1px dotted #E5E8E2;
      font-size: 8.6pt;
    }

    .toc-row:last-child {
      border-bottom: none;
    }

    .toc-title {
      font-weight: 600;
      color: #171A1D;
    }

    .toc-meta {
      color: #525B63;
      white-space: nowrap;
      font-size: 8pt;
    }

    .cover-footer {
      font-size: 8.2pt;
      color: #525B63;
      padding-top: 10px;
      border-top: 1px solid #DDE1D9;
      display: flex;
      justify-content: space-between;
    }

    /* Section Headings */
    .part-banner {
      background: #F6F7F4;
      border: 1px solid #DDE1D9;
      border-right: 4px solid #C8431F;
      border-radius: 6px;
      padding: 10px 14px;
      margin: 0 0 12px;
      break-after: avoid;
    }

    .part-banner.seismic {
      border-right-color: #0E6B7B;
    }

    .part-banner.ink {
      border-right-color: #171A1D;
    }

    .part-banner .part-kicker {
      font-size: 8pt;
      color: #525B63;
      font-weight: 600;
    }

    .part-banner h2 {
      font-size: 15pt;
      font-weight: 800;
      color: #171A1D;
    }

    /* Audit Cards */
    .audit-card {
      border: 1px solid #DDE1D9;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 10px;
      background: #FFFFFF;
      break-inside: avoid;
    }

    .audit-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 7px;
      font-size: 8.8pt;
    }

    .audit-num {
      font-family: "IBM Plex Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      color: #525B63;
      margin-left: 6px;
    }

    .audit-loc {
      color: #171A1D;
      font-size: 9.4pt;
    }

    .audit-meta {
      font-size: 7.9pt;
      color: #525B63;
      white-space: nowrap;
    }

    .audit-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .audit-box {
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 8.6pt;
      line-height: 1.55;
    }

    .wrong-box {
      background: #FAFBF9;
      border: 1px solid #E5E8E2;
    }

    .fix-box {
      background: #F4F9FA;
      border: 1px solid #CFE2E6;
    }

    .box-label {
      font-size: 7.6pt;
      font-weight: 700;
      color: #525B63;
      margin-bottom: 2px;
    }

    /* Lesson Blocks */
    .lesson-section {
      margin-bottom: 12px;
    }

    .lesson-header {
      border-bottom: 2px solid #C8431F;
      padding-bottom: 5px;
      margin-bottom: 6px;
      break-inside: avoid;
      break-after: avoid;
    }

    .lesson-meta {
      font-size: 7.5pt;
      color: #525B63;
      margin-bottom: 1px;
    }

    .lesson-group {
      font-weight: 700;
    }

    .lesson-title {
      font-size: 11.8pt;
      font-weight: 800;
      color: #171A1D;
      margin-bottom: 4px;
    }

    .lesson-tip {
      font-size: 7.9pt;
      color: #2C343A;
      background: #F6F7F4;
      border: 1px solid #E5E8E2;
      border-radius: 5px;
      padding: 4px 8px;
    }

    .qa-card {
      border: 1px solid #E2E5DE;
      border-radius: 6px;
      padding: 6px 9px;
      margin-bottom: 5px;
      background: #FFFFFF;
      break-inside: avoid;
    }

    .qa-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 2px;
    }

    .qa-q-wrap {
      display: flex;
      align-items: baseline;
      gap: 5px;
      flex: 1;
    }

    .qa-num {
      font-family: "IBM Plex Mono", monospace;
      font-size: 7.4pt;
      font-weight: 600;
      color: #525B63;
      flex-shrink: 0;
    }

    .qa-prompt {
      font-size: 8.7pt;
      font-weight: 700;
      color: #171A1D;
      line-height: 1.34;
    }

    .qa-page {
      font-size: 7.4pt;
      color: #525B63;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .qa-answer {
      font-size: 8.4pt;
      color: #0E5866;
      line-height: 1.48;
    }

    .qa-answer strong {
      color: #171A1D;
    }

    .qa-why {
      font-size: 7.7pt;
      color: #525B63;
      margin-top: 2px;
      padding-top: 2px;
      border-top: 1px dashed #ECEFE9;
    }

    .qa-why strong {
      color: #171A1D;
    }

    .qa-flag {
      font-size: 7.6pt;
      color: #962D12;
      background: #FBECE8;
      border: 1px solid #EBC0B4;
      border-radius: 4px;
      padding: 3px 7px;
      margin-top: 3px;
    }

    .cheat-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 12px;
      break-inside: avoid;
    }

    .cheat-box {
      background: #FAFBF9;
      border: 1px solid #DDE1D9;
      border-radius: 7px;
      padding: 9px 11px;
      font-size: 8.1pt;
      line-height: 1.55;
    }

    .cheat-box h4 {
      font-size: 9.2pt;
      font-weight: 700;
      color: #171A1D;
      margin-bottom: 4px;
    }

    /* Mercalli Reference Table */
    .table-wrap {
      border: 1px solid #DDE1D9;
      border-radius: 8px;
      overflow: hidden;
      margin-top: 12px;
      break-inside: avoid;
    }

    .table-title {
      background: #F6F7F4;
      padding: 7px 12px;
      font-size: 10pt;
      font-weight: 700;
      color: #171A1D;
      border-bottom: 1px solid #DDE1D9;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.2pt;
    }

    th, td {
      padding: 5px 8px;
      border-bottom: 1px solid #EFF1EC;
      text-align: right;
    }

    tr:last-child td {
      border-bottom: none;
    }

    th {
      background: #FAFBF9;
      font-weight: 700;
      color: #525B63;
      font-size: 7.8pt;
    }

    .m-roman {
      font-family: "IBM Plex Mono", monospace;
      font-weight: 700;
      color: #C8431F;
      width: 48px;
      text-align: center;
    }

    .m-num {
      font-family: "IBM Plex Mono", monospace;
      color: #525B63;
      width: 42px;
      text-align: center;
    }

    .page-break-before {
      page-break-before: always;
    }
  </style>
</head>
<body>
  <!-- Cover Page -->
  <div class="cover">
    <div class="cover-top-tag">
      <span>ثانوية محمد بن واسع · علم الأرض والفضاء (1-1)</span>
      <span>الفصل السادس · ص 180–216</span>
    </div>

    <div class="cover-hero">
      <div class="cover-kicker">ملف الحلول النموذجية والتصحيح المعنوي</div>
      <h1 class="cover-title">حل وتصحيح أوراق عمل<br/>البراكين والزلازل كاملةً</h1>
      <p class="cover-sub">
        نسخة مراجعة مرتّبة ومُدقّقة كلمةً بكلمة من كتاب علم الأرض والفضاء المرفق، تقتصر حصراً على
        <strong>الدروس 26–35 وواجب 6</strong>، مع تقرير صريح لكل خطأ مطبعي أو علمي أو رقم صفحة مرصود في الأوراق وشرح المعنى خلف كل إجابة لتسهيل الفهم لا الحفظ.
      </p>

      <div class="stats-strip">
        <div class="stat-box">
          <div class="stat-num">${EXACT_WORKSHEET_LESSONS.length}</div>
          <div class="stat-label">درساً محلولاً (26–35 + واجب 6)</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">${totalQuestions}</div>
          <div class="stat-label">بنداً وسؤالاً محلولاً بالمرجع</div>
        </div>
        <div class="stat-box">
          <div class="stat-num" style="color: #C8431F;">${WORKSHEET_PDF_AUDIT_NOTES.length}</div>
          <div class="stat-label">أخطاء وملاحظات دقيقة مرصودة</div>
        </div>
      </div>

      <div class="toc-box">
        <div class="toc-heading">فهرس المحتويات (صفحات الأوراق والكتاب)</div>
        <div class="toc-row">
          <span class="toc-title" style="color: #C8431F;">القسم الأول: تقرير الأخطاء والملاحظات الستة في الأوراق والكتاب</span>
          <span class="toc-meta">ص <span dir="ltr" class="ltr-num">189–207</span></span>
        </div>
        ${tocHtml}
        <div class="toc-row">
          <span class="toc-title" style="color: #0E6B7B;">ملحق مرجعي: جدول مقياس ميركالي المعدّل الكامل (I إلى XII)</span>
          <span class="toc-meta">جدول 6-2 · ص 205</span>
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <span>فهم الأرض — البراكين والزلازل</span>
      <span>مبني على الكتاب المدرسي المرفق وأوراق عمل ثانوية محمد بن واسع</span>
    </div>
  </div>

  <!-- Section 1: 6 Exact Audit Notes -->
  <div class="part-banner">
    <div class="part-kicker">القسم الأول · المطابقة الحرفية بين الأوراق والكتاب</div>
    <h2>أخطاء وملاحظات مكتشفة في أوراق العمل (${WORKSHEET_PDF_AUDIT_NOTES.length} نقاط دقيقة)</h2>
  </div>
  ${auditNotesHtml}

  <!-- Section 2: Volcanoes Lessons 26-30 -->
  <div class="page-break-before"></div>
  <div class="part-banner">
    <div class="part-kicker">القسم الثاني · البراكين (ص 180–194 من الكتاب)</div>
    <h2>حلول أوراق العمل — الدروس 26 إلى 30</h2>
  </div>
  ${volcanoLessonsHtml}

  <!-- Section 3: Earthquakes Lessons 31-35 -->
  <div class="page-break-before"></div>
  <div class="part-banner seismic">
    <div class="part-kicker">القسم الثالث · الزلازل (ص 196–216 من الكتاب)</div>
    <h2>حلول أوراق العمل — الدروس 31 إلى 35</h2>
  </div>
  ${quakeLessonsHtml}

  <!-- Mercalli Table Appendix -->
  <div class="table-wrap">
    <div class="table-title">ملحق مرجعي: مقياس ميركالي المعدّل لشدة الزلازل (الجدول 6-2، ص 205)</div>
    <table>
      <thead>
        <tr>
          <th style="text-align: center;">الرقم الروماني</th>
          <th style="text-align: center;">الدرجة</th>
          <th>الوصف المعتمد في الكتاب</th>
        </tr>
      </thead>
      <tbody>
        ${mercalliRowsHtml}
      </tbody>
    </table>
  </div>

  <!-- Section 4: HW 6 Complete -->
  <div class="page-break-before"></div>
  <div class="part-banner ink">
    <div class="part-kicker">القسم الرابع · مراجعة شاملة وتصحيح الأسئلة</div>
    <h2>واجب 6 الكامل — الحل والتدقيق (ص 58–59 من الأوراق)</h2>
  </div>
  ${hw6LessonsHtml}

  <div class="part-banner ink" style="margin-top: 14px;">
    <div class="part-kicker">ورقة المراجعة السريعة قبل الاختبار</div>
    <h2>القواعد الذهبية للفهم المعنوي السريع (البراكين والزلازل)</h2>
  </div>
  <div class="cheat-grid">
    <div class="cheat-box">
      <h4 style="color: #C8431F;">البراكين — السيليكا تحكم كل شيء</h4>
      <div>• <strong>بازلتية (<span dir="ltr" class="ltr-num">&lt;50%</span> سيليكا):</strong> قليلة اللزوجة ← هادئة ← بركان <strong>درعي</strong> (الأضخم، مثل جبل عناز وحرة رهط).</div>
      <div>• <strong>أنديزيتية (<span dir="ltr" class="ltr-num">50–60%</span>):</strong> لزوجة متوسطة ← متوسطة الشدة (مثل بركان تامبورا).</div>
      <div>• <strong>ريوليتية (<span dir="ltr" class="ltr-num">&gt;60%</span> سيليكا):</strong> لزجة جداً تحبس الغاز ← متفجرة عنيفة ← بركان <strong>مركّب</strong> (الأخطر، مثل جبل القدر).</div>
      <div>• <strong>المخروطي:</strong> أصغر الأنواع (<span dir="ltr" class="ltr-num">≤500 m</span>) وشديد الانحدار من فتات اللابة (حرة الشاقة بالعيص).</div>
      <div>• <strong>الكالديرا:</strong> قمة منهارة بعد إفراغ حجرة الصهارة (قطرها قد يصل <span dir="ltr" class="ltr-num">50 km</span>، فوهة الهتيمة بطابة حائل).</div>
    </div>
    <div class="cheat-box">
      <h4 style="color: #0E6B7B;">الزلازل — أرقام ومقارنات لا تُنسى</h4>
      <div>• <strong>الأمواج:</strong> <span dir="ltr" class="ltr-num">P</span> أولية ضاغطة (تصل أولاً وتعبر السائل)، <span dir="ltr" class="ltr-num">S</span> ثانوية قصّية (صلب فقط)، السطحية أبطأ وأشد تدميراً.</div>
      <div>• <strong>نطاقات الظل:</strong> ظل <span dir="ltr" class="ltr-num">P: 103°–143°</span>، ظل <span dir="ltr" class="ltr-num">S: 103°–180°</span> ← دليل سيولة اللب الخارجي!</div>
      <div>• <strong>ريختر مقابل ميركالي:</strong> ريختر/العزم = رقم واحد للطاقة (كل درجة = <span dir="ltr" class="ltr-num">×10</span> سعة و<span dir="ltr" class="ltr-num">≈ ×32</span> طاقة، درجتان = <span dir="ltr" class="ltr-num">×1,024</span>). ميركالي (<span dir="ltr" class="ltr-num">I–XII</span>) = الشدة والضرر حسب المكان.</div>
      <div>• <strong>تحديد المركز السطحي:</strong> نحتاج <strong>3 محطات رصد على الأقل</strong>.</div>
      <div>• <strong>الأحزمة:</strong> <span dir="ltr" class="ltr-num">80%</span> المحيط الهادئ، <span dir="ltr" class="ltr-num">15%</span> البحر المتوسط.</div>
    </div>
  </div>
  <div class="cheat-box" style="margin-top: 8px; break-inside: avoid;">
    <h4>لا تخلط أبداً بين هذه الأزواج (فخاخ الاختبارات)</h4>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px;">
      <div>• <strong>الصهارة</strong> (تحت السطح) ≠ <strong>اللابة</strong> (فوق السطح).</div>
      <div>• <strong>البؤرة</strong> (نقطة الكسر بالعمق) ≠ <strong>المركز السطحي</strong> (فوقها على السطح).</div>
      <div>• <strong>السيزمومتر</strong> (الجهاز) ≠ <strong>السيزموجرام</strong> (الرسم/المخطط).</div>
      <div>• <strong>الرماد البركاني</strong> (فتات صخر وزجاج <span dir="ltr" class="ltr-num">&lt;2 mm</span>) ≠ رماد الخشب.</div>
      <div>• <strong>القوة</strong> (ثابتة للزلزال) ≠ <strong>الشدة</strong> (تتغير بالبُعد ونوع التربة والمباني).</div>
      <div>• <strong>عامل لا يؤثر بتشكل الصهارة:</strong> <strong>الزمن</strong> (والعوامل المؤثرة 5 وليس 6).</div>
    </div>
  </div>
</body>
</html>`;

const outPath = path.resolve(process.cwd(), 'public', 'solved-worksheets-source.html');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');
console.log('Generated HTML source:', outPath, 'bytes:', Buffer.byteLength(html, 'utf8'));
