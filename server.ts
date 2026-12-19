import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '24mb' }));

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
]);

const MAX_FILES_PER_ROLE = 4;
const MAX_SINGLE_FILE_BYTES = 8 * 1024 * 1024;
const MAX_TEXT_LENGTH = 40000;

interface UploadedFileInput {
  name: string;
  mimeType: string;
  dataBase64: string;
}

interface AnalyzeWorksheetBody {
  referenceText?: string;
  referenceFiles?: UploadedFileInput[];
  worksheetText?: string;
  worksheetFiles?: UploadedFileInput[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function validateFileList(files: unknown, label: string): { ok: true; items: UploadedFileInput[] } | { ok: false; error: string } {
  if (files === undefined || files === null) {
    return { ok: true, items: [] };
  }
  if (!Array.isArray(files)) {
    return { ok: false, error: `تنسيق ملفات ${label} غير صالح.` };
  }
  if (files.length > MAX_FILES_PER_ROLE) {
    return { ok: false, error: `الحد الأقصى لملفات ${label} هو ${MAX_FILES_PER_ROLE} ملفات.` };
  }

  const sanitized: UploadedFileInput[] = [];
  for (const raw of files) {
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: `أحد ملفات ${label} تالف.` };
    }
    const candidate = raw as Partial<UploadedFileInput>;
    const mimeType = typeof candidate.mimeType === 'string' ? candidate.mimeType.trim() : '';
    const dataBase64 = typeof candidate.dataBase64 === 'string' ? candidate.dataBase64.trim() : '';
    const name = typeof candidate.name === 'string' ? candidate.name.slice(0, 120) : 'ملف';

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return { ok: false, error: `نوع الملف "${name}" غير مدعوم. يُقبل PDF أو PNG أو JPG أو WebP أو TXT.` };
    }
    if (!dataBase64 || !/^[A-Za-z0-9+/=\s]+$/.test(dataBase64)) {
      return { ok: false, error: `بيانات الملف "${name}" غير صالحة.` };
    }
    const approxBytes = Math.floor((dataBase64.replace(/\s/g, '').length * 3) / 4);
    if (approxBytes > MAX_SINGLE_FILE_BYTES) {
      return { ok: false, error: `حجم الملف "${name}" يتجاوز الحد المسموح (8 ميجابايت).` };
    }
    sanitized.push({ name, mimeType, dataBase64: dataBase64.replace(/\s/g, '') });
  }
  return { ok: true, items: sanitized };
}

function fileToContentBlock(file: UploadedFileInput): Record<string, string> {
  if (file.mimeType === 'application/pdf') {
    return {
      type: 'document',
      mime_type: 'application/pdf',
      data: file.dataBase64,
    };
  }
  if (file.mimeType === 'text/plain') {
    const decoded = Buffer.from(file.dataBase64, 'base64').toString('utf8').slice(0, MAX_TEXT_LENGTH);
    return {
      type: 'text',
      text: `محتوى الملف النصي (${file.name}):\n${decoded}`,
    };
  }
  return {
    type: 'image',
    mime_type: file.mimeType,
    data: file.dataBase64,
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasReferenceEngine: Boolean(getGeminiClient()) });
});

function sendPublicPdf(res: Response, filename: string) {
  const candidates = [
    path.resolve(__dirname, 'public', filename),
    path.resolve(__dirname, 'dist', filename),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    res.status(404).json({ error: 'ملف PDF غير موجود حالياً.' });
    return;
  }
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.sendFile(filePath);
}

app.get('/api/download-solved-pdf', (_req: Request, res: Response) => {
  sendPublicPdf(res, 'original-worksheets-solved.pdf');
});

app.get('/api/download-guide-pdf', (_req: Request, res: Response) => {
  sendPublicPdf(res, 'solved-worksheets-volcanoes-earthquakes.pdf');
});

app.post('/api/analyze-worksheet', async (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as AnalyzeWorksheetBody;
    const referenceText = typeof body.referenceText === 'string' ? body.referenceText.trim().slice(0, MAX_TEXT_LENGTH) : '';
    const worksheetText = typeof body.worksheetText === 'string' ? body.worksheetText.trim().slice(0, MAX_TEXT_LENGTH) : '';

    const refFilesResult = validateFileList(body.referenceFiles, 'المرجع');
    if (!refFilesResult.ok) {
      res.status(400).json({ error: refFilesResult.error });
      return;
    }

    const wsFilesResult = validateFileList(body.worksheetFiles, 'ورقة العمل');
    if (!wsFilesResult.ok) {
      res.status(400).json({ error: wsFilesResult.error });
      return;
    }

    const hasWorksheet = worksheetText.length > 0 || wsFilesResult.items.length > 0;
    const hasReference = referenceText.length > 0 || refFilesResult.items.length > 0;

    if (!hasWorksheet) {
      res.status(400).json({ error: 'يرجى إرفاق ورقة العمل أو لصق نص أسئلتها وحلولها قبل التحليل.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'خدمة تحليل الملفات غير متوفرة حالياً لعدم توفر مفتاح الخادم. يمكنك استخدام بنك تصحيح الأخطاء الشائعة أدناه أو التحقق من إعدادات Secrets.',
      });
      return;
    }

    const inputBlocks: Array<Record<string, string>> = [];

    if (hasReference) {
      inputBlocks.push({
        type: 'text',
        text: '=== أولاً: ملف المرجع الأساسي (كتاب علوم الأرض) ===',
      });
      for (const file of refFilesResult.items) {
        inputBlocks.push({ type: 'text', text: `[ملف مرجعي: ${file.name}]` });
        inputBlocks.push(fileToContentBlock(file));
      }
      if (referenceText) {
        inputBlocks.push({ type: 'text', text: `نص مرجعي مضاف:\n${referenceText}` });
      }
    } else {
      inputBlocks.push({
        type: 'text',
        text: '=== ملاحظة: لم يُرفق ملف كتاب مرجعي في هذا الطلب. اعتمد على الحقائق العلمية المنهجية القياسية لدروس البراكين والزلازل وأشر بوضوح إلى ذلك في الملخص. ===',
      });
    }

    inputBlocks.push({
      type: 'text',
      text: '=== ثانياً: أوراق العمل / الحلول المراد حلها وتدقيقها ===',
    });
    for (const file of wsFilesResult.items) {
      inputBlocks.push({ type: 'text', text: `[ورقة عمل: ${file.name}]` });
      inputBlocks.push(fileToContentBlock(file));
    }
    if (worksheetText) {
      inputBlocks.push({ type: 'text', text: `نص ورقة العمل / الحلول:\n${worksheetText}` });
    }

    inputBlocks.push({
      type: 'text',
      text: 'حلل كل سؤال متعلق بـ **البراكين والزلازل فقط**، صحح أي خطأ موجود في الحل إن وجد، واشرح كل إجابة بفهم معنوي وسبب التسمية ومثال واقعي واضح. تجاهل أي أسئلة خارج نطاق البراكين والزلازل وضع عددها في skippedOutOfScopeCount.',
    });

    const systemInstruction = `أنت أستاذ علوم أرض متخصص في الشرح المعنوي العميق وليس الحفظ الآلي.
مهمتك:
1. اقتصر حصراً على دروس البراكين والزلازل فقط.
2. إذا أُرفق ملف علوم الأرض، فاجعله المرجع الأول والأساسي للحقائق والمصطلحات وأرقام الصفحات إن ظهرت.
3. لكل سؤال في ورقة العمل: حدّد حالته بدقة ("صحيح" إذا كان الحل الموجود سليماً، "خطأ" إذا كان فيه خطأ علمي يحتاج تصحيحاً، "ناقص" إذا كان غير مكتمل، "غير محلول" إذا لم يُكتب له حل).
4. لا تكتفِ بتصحيح النص: وضّح لماذا سُمّي المصطلح بهذا الاسم وارتباطه بالشكل/المعنى، وأعطِ مثالاً عملياً من الحياة اليومية يرسّخ الفهم.
5. اكتب بلغة عربية فصيحة سلسة وواضحة للطالب.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputBlocks as unknown as string,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            referenceUsed: {
              type: 'string',
              description: 'توضيح ما إذا تم الاعتماد على ملف الكتاب المرفق أم المنهج القياسي.',
            },
            summary: {
              type: 'string',
              description: 'ملخص موجز لنتيجة تصحيح أوراق العمل وأهم نقاط الضعف المعنوية المكتشفة.',
            },
            skippedOutOfScopeCount: {
              type: 'integer',
              description: 'عدد الأسئلة المستبعدة لأنها خارج درسي البراكين والزلازل.',
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  questionNumber: { type: 'string' },
                  topic: {
                    type: 'string',
                    enum: ['البراكين', 'الزلازل'],
                  },
                  status: {
                    type: 'string',
                    enum: ['صحيح', 'خطأ', 'ناقص', 'غير محلول'],
                  },
                  questionText: { type: 'string' },
                  existingAnswer: { type: 'string' },
                  correctedAnswer: { type: 'string' },
                  errorExplanation: { type: 'string' },
                  semanticWhy: {
                    type: 'string',
                    description: 'تفسير معنوي عميق وأصل التسمية وربط الاسم بالشكل.',
                  },
                  realLifeExample: {
                    type: 'string',
                    description: 'مثال واقعي أو تشبيه تطبيقي واضح.',
                  },
                  referenceHint: {
                    type: 'string',
                    description: 'إشارة لموضع المعلومة في ملف الكتاب المرجعي أو المفهوم الأساسي.',
                  },
                },
                required: [
                  'questionNumber',
                  'topic',
                  'status',
                  'questionText',
                  'existingAnswer',
                  'correctedAnswer',
                  'errorExplanation',
                  'semanticWhy',
                  'realLifeExample',
                  'referenceHint',
                ],
              },
            },
          },
          required: ['referenceUsed', 'summary', 'skippedOutOfScopeCount', 'items'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'لم يرجع المحرك نتيجة قابلة للقراءة. يرجى المحاولة مرة أخرى.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'خطأ غير متوقع أثناء تحليل أوراق العمل.';
    console.error('[analyze-worksheet error]', message);
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({ error: 'تم تجاوز حصة الطلبات مؤقتاً. انتظر قليلاً ثم أعد المحاولة.' });
      return;
    }
    if (message.includes('403') || message.includes('API_KEY_INVALID')) {
      res.status(502).json({ error: 'تعذّر التحقق من مفتاح الخدمة في إعدادات Secrets.' });
      return;
    }
    res.status(500).json({ error: 'تعذّر إكمال تحليل أوراق العمل حالياً. تأكد من وضوح الملفات وأعد المحاولة.' });
  }
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
