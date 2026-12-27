import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askDocuments } from './ai/archive.ts';
import { MemoryBlobStore } from './blobstore/MemoryBlobStore.ts';

test('archive assistant never sends financial documents to the model for an architect', async () => {
  process.env.OLLAMA_URL = 'http://ai.test';
  const sent: string[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (url: any, init: any) => {
    sent.push(init.body);
    const body = JSON.parse(init.body);
    const out = String(url).endsWith('/api/embed') ? { embeddings: body.input.map(() => [1, 1]) } : { message: { content: 'ok [1]' } };
    return new Response(JSON.stringify(out));
  }) as typeof fetch;
  const doc = (id: string, docType: string, text: string) =>
    ({ id, docType, title: id, fileDataUrl: `data:text/plain;base64,${Buffer.from(text).toString('base64')}`, fileName: `${id}.txt`, mimeType: 'text/plain' }) as any;
  try {
    const res = await askDocuments('?', [doc('plan', 'plans', 'PUBLIC'), doc('deal', 'contract', 'SECRET')], 'architect', new MemoryBlobStore());
    assert.equal(res.sources.length, 1);
    assert.ok(!sent.join().includes('SECRET'));
  } finally {
    globalThis.fetch = realFetch;
  }
});
