import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Sparkles, Trophy, XCircle } from "lucide-react";
import { PageHeader, ProgressBar, Segmented } from "../components/ui";
import { SUBJECTS } from "../lib/data";
import { generateQuiz, type QuizInput, type QuizQuestion } from "../lib/mockAI";

type Phase = "setup" | "taking" | "results";
const levels = ["Easy", "Medium", "Hard"];

export default function Quiz() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [cfg, setCfg] = useState<QuizInput>({
    topic: "",
    subject: SUBJECTS[0],
    difficulty: "Medium",
    count: 5,
    type: "MCQ",
  });
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [index, setIndex] = useState(0);

  const start = () => {
    setQuestions(generateQuiz(cfg));
    setAnswers({});
    setIndex(0);
    setPhase("taking");
  };

  const score = questions.filter((q) => answers[q.id] === q.answer).length;
  const answered = Object.keys(answers).length;

  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-3xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
        <PageHeader title="Quiz Generator" subtitle="Create a practice quiz on any topic and see how well you know it." />
        <form
          className="card space-y-5 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <div>
            <label className="label" htmlFor="q-topic">
              Topic
            </label>
            <input
              id="q-topic"
              className="input"
              placeholder="e.g. Binary Search Trees"
              value={cfg.topic}
              onChange={(e) => setCfg({ ...cfg, topic: e.target.value })}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="q-subject">
                Subject
              </label>
              <select id="q-subject" className="input" value={cfg.subject} onChange={(e) => setCfg({ ...cfg, subject: e.target.value })}>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="q-count">
                Number of questions
              </label>
              <select id="q-count" className="input" value={cfg.count} onChange={(e) => setCfg({ ...cfg, count: Number(e.target.value) })}>
                {[5, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} questions
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="label">Difficulty</span>
              <Segmented options={levels.map((l) => ({ value: l, label: l }))} value={cfg.difficulty} onChange={(v) => setCfg({ ...cfg, difficulty: v })} />
            </div>
            <div>
              <span className="label">Question type</span>
              <Segmented
                options={[
                  { value: "MCQ", label: "Multiple choice" },
                  { value: "True/False", label: "True / False" },
                ]}
                value={cfg.type}
                onChange={(v) => setCfg({ ...cfg, type: v })}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full sm:w-auto">
            <Sparkles size={16} /> Generate Quiz
          </button>
        </form>
      </div>
    );
  }

  if (phase === "taking") {
    const q = questions[index];
    const last = index === questions.length - 1;
    return (
      <div className="mx-auto max-w-3xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
        <div className="mb-4 flex items-center justify-between text-sm">
          <div>
            <span className="font-semibold">{cfg.topic.trim() || cfg.subject}</span>
            <span className="text-muted"> · {cfg.difficulty}</span>
          </div>
          <span className="text-muted">
            {answered}/{questions.length} answered
          </span>
        </div>
        <ProgressBar value={((index + 1) / questions.length) * 100} className="mb-6" />

        <div className="card p-6">
          <div className="text-xs font-semibold uppercase tracking-wide text-primary">
            Question {index + 1} of {questions.length}
          </div>
          <h2 className="mt-2 text-lg font-semibold leading-snug">{q.question}</h2>
          <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Answer options">
            {q.options.map((opt, i) => {
              const selected = answers[q.id] === i;
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAnswers({ ...answers, [q.id]: i })}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                    selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-line hover:border-primary/40 hover:bg-soft"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                      selected ? "border-primary bg-primary text-white" : "border-line text-muted"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button type="button" className="btn-ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            <ArrowLeft size={16} /> Previous
          </button>
          {last ? (
            <button type="button" className="btn-primary" disabled={answered < questions.length} onClick={() => setPhase("results")}>
              Submit Quiz
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => setIndex(index + 1)}>
              Next <ArrowRight size={16} />
            </button>
          )}
        </div>
        {last && answered < questions.length && (
          <p className="mt-3 text-right text-xs text-muted">Answer all questions to submit ({questions.length - answered} left).</p>
        )}
      </div>
    );
  }

  // results
  const pct = Math.round((score / questions.length) * 100);
  const message = pct >= 80 ? "Excellent work!" : pct >= 60 ? "Good effort, keep practising." : "Review the explanations and try again.";
  return (
    <div className="mx-auto max-w-3xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
      <PageHeader title="Quiz Results" subtitle={`${cfg.topic.trim() || cfg.subject} · ${cfg.difficulty}`} />

      <div className="card p-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(var(--soft))" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="rgb(var(--primary))"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                strokeDashoffset={2 * Math.PI * 52 * (1 - pct / 100)}
                className="transition-[stroke-dashoffset] duration-700"
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-3xl font-semibold">{pct}%</div>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center gap-2 text-lg font-semibold sm:justify-start">
              <Trophy size={20} className="text-primary" /> {message}
            </div>
            <div className="mt-1 text-sm text-muted">
              Final score: {score} / {questions.length}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-soft p-3">
                <div className="text-xl font-semibold text-success">{score}</div>
                <div className="text-xs text-muted">Correct</div>
              </div>
              <div className="rounded-xl bg-soft p-3">
                <div className="text-xl font-semibold text-red-500">{questions.length - score}</div>
                <div className="text-xs text-muted">Incorrect</div>
              </div>
              <div className="rounded-xl bg-soft p-3">
                <div className="text-xl font-semibold">{pct}%</div>
                <div className="text-xs text-muted">Percentage</div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
          <button type="button" className="btn-primary" onClick={start}>
            <RotateCcw size={16} /> Retry Quiz
          </button>
          <button type="button" className="btn-ghost" onClick={() => setPhase("setup")}>
            New Quiz
          </button>
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-[15px] font-semibold">Review & explanations</h2>
      <ul className="space-y-3">
        {questions.map((q) => {
          const ok = answers[q.id] === q.answer;
          return (
            <li key={q.id} className="card p-5">
              <div className="flex items-start gap-3">
                {ok ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-success" /> : <XCircle size={20} className="mt-0.5 shrink-0 text-red-500" />}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">
                    {q.id}. {q.question}
                  </div>
                  <div className="mt-2 space-y-1 text-sm">
                    <div className={ok ? "text-success" : "text-red-500"}>Your answer: {q.options[answers[q.id]]}</div>
                    {!ok && <div className="text-success">Correct answer: {q.options[q.answer]}</div>}
                  </div>
                  <p className="mt-2.5 rounded-lg bg-soft px-3 py-2 text-sm text-muted">
                    <span className="font-medium text-ink">Explanation: </span>
                    {q.explanation}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
