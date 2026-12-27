import { useState } from 'react';
import { getStoredToken } from '../../services/api.ts';

type Result = { answer: string; sources: { n: number; title: string; excerpt: string }[]; unreadable: string[] };

export function AskArchive({ fileId }: { fileId: string }) {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask() {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`/api/files/${encodeURIComponent(fileId)}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getStoredToken()}` },
        body: JSON.stringify({ question }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setResult(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-5 space-y-3 rounded-lg border p-4" dir="auto">
      <h3 className="font-semibold">اسأل وثائق هذا الملف</h3>
      <div className="flex gap-2">
        <input className="min-w-0 flex-1 rounded-md border bg-transparent px-3 py-2" value={question} maxLength={500}
          aria-label="سؤالك" placeholder="ما الذي اتفقنا عليه بخصوص الواجهة؟"
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && question.trim() && ask()} />
        <button type="button" className="rounded-md border px-4 py-2 disabled:opacity-50" disabled={loading || !question.trim()} onClick={ask}>
          {loading ? 'جارٍ البحث…' : 'اسأل'}
        </button>
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {result && (
        <div className="space-y-2">
          <p className="whitespace-pre-wrap">{result.answer}</p>
          {result.sources.map((s) => (
            <details key={s.n}>
              <summary>[{s.n}] {s.title}</summary>
              <p className="whitespace-pre-wrap text-sm opacity-80">{s.excerpt}</p>
            </details>
          ))}
          {result.unreadable.length > 0 && <p className="text-sm opacity-70">لم تُقرأ: {result.unreadable.join('، ')}</p>}
        </div>
      )}
    </section>
  );
}
