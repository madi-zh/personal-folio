import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Markdown from 'react-markdown';
import recorded from '../data/assistant-runs.json';
import { sendMessageStream } from '../lib/chatApi';
import type { RetrievalTrace } from '../types/chat';

type Phase = 'searching' | 'found' | 'ranked' | 'answering' | 'done';

const ROW_HEIGHT = 30;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

function ordinal(n: number) {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${suffix}`;
}

function explain(trace: RetrievalTrace) {
  const before = trace.candidates.findIndex((c) => c.rank === 1) + 1;
  if (before === 0) return 'Nothing in my notes was close enough, so the assistant had no notes to use.';
  const { section } = trace.candidates[before - 1];
  if (before === 1) return `Search and the reranker agreed: “${section}” is the best match.`;
  return `Search alone placed “${section}” ${ordinal(before)}. The reranker read the question again and moved it to 1st.`;
}

export default function AssistantTrace() {
  const [question, setQuestion] = useState(recorded.runs[0].question);
  const [draft, setDraft] = useState('');
  const [phase, setPhase] = useState<Phase>('searching');
  const [trace, setTrace] = useState<RetrievalTrace | null>(null);
  const [answer, setAnswer] = useState('');
  const [totalMs, setTotalMs] = useState<number | null>(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Starting a new question makes every earlier one stop updating the panel
  const runId = useRef(0);
  const notesRef = useRef<HTMLDivElement>(null);

  const begin = useCallback((nextQuestion: string, isLive: boolean) => {
    runId.current += 1;
    setQuestion(nextQuestion);
    setLive(isLive);
    setPhase('searching');
    setTrace(null);
    setAnswer('');
    setTotalMs(null);
    setError(null);
    return runId.current;
  }, []);

  const replay = useCallback(
    async (index: number) => {
      const run = recorded.runs[index];
      const id = begin(run.question, false);
      const current = () => runId.current === id;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTrace(run.trace);
        setAnswer(run.answer);
        setTotalMs(run.total_ms);
        setPhase('done');
        return;
      }

      await wait(500);
      if (!current()) return;
      setTrace(run.trace);
      setPhase('found');
      await wait(1300);
      if (!current()) return;
      setPhase('ranked');
      await wait(1100);
      if (!current()) return;
      setPhase('answering');
      const words = run.answer.split(/(?<=\s)/);
      for (let shown = 2; shown < words.length; shown += 2) {
        setAnswer(words.slice(0, shown).join(''));
        await wait(35);
        if (!current()) return;
      }
      setAnswer(run.answer);
      setTotalMs(run.total_ms);
      setPhase('done');
    },
    [begin]
  );

  // Wait until the notes are on screen, so phone visitors don't miss the first run
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (runId.current === 0) replay(0);
      },
      { threshold: 0.3 }
    );
    if (notesRef.current) observer.observe(notesRef.current);
    return () => observer.disconnect();
  }, [replay]);

  const askLive = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    const id = begin(text, true);
    const current = () => runId.current === id;
    const started = performance.now();
    let received = '';
    let ranked: Promise<void> | null = null;

    try {
      await sendMessageStream(
        text,
        [],
        (token) => {
          received += token;
          if (!current()) return;
          if (!ranked) {
            // A backend without tracing still answers, just without the steps
            setPhase('answering');
            setAnswer(received);
          }
        },
        (nextTrace) => {
          ranked = (async () => {
            if (!current()) return;
            setTrace(nextTrace);
            setPhase('found');
            await wait(900);
            if (current()) setPhase('ranked');
            await wait(700);
          })();
        }
      );
      const elapsed = performance.now() - started;
      await ranked;
      if (!current()) return;
      setAnswer(received);
      setTotalMs(elapsed);
      setPhase('done');
    } catch (err) {
      if (!current()) return;
      setError(err instanceof Error && err.message.startsWith('Too many')
        ? err.message
        : 'The live assistant can’t be reached. Pick one of the recorded questions instead.');
      setPhase('done');
    }
  };

  const isRanked = phase === 'ranked' || phase === 'answering' || phase === 'done';
  const candidates = trace?.candidates ?? [];
  const kept = candidates.filter((c) => c.rank !== null).length;
  let nextDropped = kept;
  const rows = candidates.map((candidate, index) => ({
    ...candidate,
    before: index + 1,
    position: !isRanked ? index : candidate.rank !== null ? candidate.rank - 1 : nextDropped++,
  }));

  return (
    <section aria-label="Watch my AI assistant answer" className="mt-10 border border-border rounded-lg bg-surface overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-border">
        <p className="text-text-secondary">
          This is the AI assistant I built for this site. Ask it about me and watch how it finds the answer.
        </p>
        <form onSubmit={askLive} className="mt-4 flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Your question about Madi"
            placeholder="Ask your own question"
            maxLength={300}
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-base text-text-primary placeholder:text-text-secondary focus:outline-2 focus:outline-accent"
          />
          <button
            type="submit"
            className="rounded-md bg-[#7c3aed] hover:bg-[#6d28d9] px-4 py-2 font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Ask
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {recorded.runs.map((run, index) => (
            <button
              key={run.question}
              type="button"
              onClick={() => replay(index)}
              aria-pressed={question === run.question}
              className={`py-1 text-left text-sm underline-offset-4 transition-colors hover:text-text-primary ${
                question === run.question ? 'text-text-primary underline decoration-accent decoration-2' : 'text-text-secondary'
              }`}
            >
              {run.question}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2">
        <div ref={notesRef} className="p-5 sm:p-6 border-b md:border-b-0 md:border-r border-border">
          <h2 className="font-semibold text-text-primary">
            {isRanked ? `The ${kept} notes it chose to read` : 'Searching my notes'}
          </h2>
          <ol className="relative mt-3" style={{ height: 12 * ROW_HEIGHT }}>
            {rows.map((row) => {
              const read = isRanked && row.rank !== null;
              const moved = read ? row.before - (row.rank ?? 0) : 0;
              return (
                <li
                  key={`${row.before}-${row.section}`}
                  className={`absolute inset-x-0 flex items-center gap-3 text-sm transition-[transform,opacity] duration-700 ease-in-out motion-reduce:transition-none ${
                    isRanked && !read ? 'opacity-60' : ''
                  }`}
                  style={{ height: ROW_HEIGHT, transform: `translateY(${row.position * ROW_HEIGHT}px)` }}
                >
                  <span className={`w-5 shrink-0 text-right tabular-nums ${read ? 'font-semibold text-accent' : 'text-text-secondary'}`}>
                    {isRanked ? row.rank ?? '' : row.before}
                  </span>
                  <span className={`min-w-0 flex-1 truncate ${read ? 'text-text-primary' : 'text-text-secondary'}`}>
                    {row.section}
                  </span>
                  <span className={`shrink-0 tabular-nums ${moved > 0 ? 'text-accent' : 'text-text-secondary'}`}>
                    {!isRanked && `${Math.round(row.similarity * 100)}% match`}
                    {moved > 0 && `was ${ordinal(row.before)}`}
                    {isRanked && !read && 'not used'}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="p-5 sm:p-6 flex flex-col">
          <h2 className="font-semibold text-text-primary">{question}</h2>
          <div aria-live="polite" aria-busy={phase !== 'done'} className="mt-3 flex-1 text-text-secondary leading-relaxed md:min-h-64">
            {error ? (
              <p className="text-text-primary">{error}</p>
            ) : (
              <Markdown
                components={{
                  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
                  strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
                  ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
                }}
              >
                {answer}
              </Markdown>
            )}
          </div>
          {phase === 'done' && !error && (
            <div className="mt-5 border-t border-border pt-4 text-sm text-text-secondary space-y-2">
              {trace && <p className="text-text-primary">{explain(trace)}</p>}
              <p>
                {trace && `Search ${seconds(trace.search_ms)}, rerank ${seconds(trace.rerank_ms)}, `}
                {totalMs !== null && `${trace ? 'full' : 'Full'} answer ${seconds(totalMs)}. `}
                {live ? 'Answered live.' : `A real run, recorded ${recorded.recordedOn}.`}{' '}
                <a href="/projects/portfolio-assistant" className="text-accent hover:underline">
                  How I built it
                </a>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
