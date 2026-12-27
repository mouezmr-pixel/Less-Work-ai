import type { Express, Response } from 'express';
import { db } from '../db.ts';
import { getBlobStore } from '../blobstore/index.ts';
import { fileScopeGuard } from '../access.ts';
import { aiEnabled, askDocuments } from '../ai/archive.ts';
import { AuthenticatedRequest, authMiddleware, requireStaff } from './shared.ts';

const busy = new Set<string>();

export function registerAiRoutes(app: Express): void {
  app.post('/api/files/:id/ask', authMiddleware, requireStaff, fileScopeGuard, async (req: AuthenticatedRequest, res: Response) => {
    if (!aiEnabled()) return res.status(501).json({ error: 'المساعد غير مفعل: اضبط OLLAMA_URL على الخادم' });
    const question = String(req.body?.question ?? '').trim();
    if (!question || question.length > 500) return res.status(400).json({ error: 'اكتب سؤالاً لا يتجاوز 500 حرف' });
    const data = db.get();
    if (!data.files.some((f) => f.id === req.params.id)) return res.status(404).json({ error: 'الملف غير موجود' });
    const userId = req.user!.id;
    if (busy.has(userId)) return res.status(429).json({ error: 'سؤالك السابق قيد المعالجة' });
    busy.add(userId);
    try {
      const docs = data.documents.filter((d) => d.fileId === req.params.id);
      res.json(await askDocuments(question, docs, req.user!.role, getBlobStore()));
    } catch (err) {
      console.error('[ai] ask failed:', err);
      res.status(502).json({ error: 'تعذر الاتصال بخادم الذكاء الاصطناعي' });
    } finally {
      busy.delete(userId);
    }
  });
}
