import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Plus, Target, Trash2 } from "lucide-react";
import { CardHeader, PageHeader, ProgressBar } from "../components/ui";
import { SUBJECTS } from "../lib/data";

interface Task {
  id: string;
  subject: string;
  title: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  minutes: number;
  done: boolean;
}
interface Goal {
  id: string;
  text: string;
  done: boolean;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const uid = () => Math.random().toString(36).slice(2, 9);
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const startOfWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7)); // Monday

function seed(): Task[] {
  const mon = startOfWeek(new Date());
  const t = (off: number, subject: string, title: string, start: string, minutes: number, done = false): Task => ({
    id: uid(),
    subject,
    title,
    date: iso(addDays(mon, off)),
    start,
    minutes,
    done,
  });
  return [
    t(0, "Python Programming", "Practise list comprehensions", "09:00", 60, true),
    t(0, "Data Structures", "Linked list problems", "16:00", 90, true),
    t(1, "Database Management", "SQL joins practice", "10:00", 60),
    t(2, "Operating Systems", "CPU scheduling notes", "18:00", 45),
    t(3, "Artificial Intelligence", "Linear regression revision", "11:00", 60),
    t(4, "Web Development", "Build responsive navbar", "17:00", 90),
    t(5, "Data Structures", "Binary tree traversal", "10:30", 75),
  ];
}

function load<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  return fallback();
}

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Planner() {
  const [tasks, setTasks] = useState<Task[]>(() => load("lm-tasks", seed));
  const [goals, setGoals] = useState<Goal[]>(() =>
    load("lm-goals", () => [
      { id: uid(), text: "Finish 20 hours of study this week", done: false },
      { id: uid(), text: "Score above 85% on the next DBMS quiz", done: false },
      { id: uid(), text: "Complete the Data Structures problem set", done: true },
    ]),
  );
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selected, setSelected] = useState(() => iso(new Date()));
  const [view, setView] = useState<"week" | "month">("week");
  const [goalText, setGoalText] = useState("");
  const [form, setForm] = useState({ subject: SUBJECTS[0], title: "", start: "18:00", minutes: 60 });

  useEffect(() => {
    try {
      localStorage.setItem("lm-tasks", JSON.stringify(tasks));
      localStorage.setItem("lm-goals", JSON.stringify(goals));
    } catch {
      /* ignore */
    }
  }, [tasks, goals]);

  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const weekTasks = tasks.filter((t) => weekDays.some((d) => iso(d) === t.date));
  const plannedMin = weekTasks.reduce((s, t) => s + t.minutes, 0);
  const doneMin = weekTasks.filter((t) => t.done).reduce((s, t) => s + t.minutes, 0);
  const dayTasks = tasks.filter((t) => t.date === selected).sort((a, b) => a.start.localeCompare(b.start));
  const todayIso = iso(new Date());

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setTasks([...tasks, { id: uid(), subject: form.subject, title: form.title.trim(), date: selected, start: form.start, minutes: form.minutes, done: false }]);
    setForm({ ...form, title: "" });
  };

  const toggle = (id: string) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id: string) => setTasks(tasks.filter((t) => t.id !== id));

  // month grid
  const monthAnchor = new Date(selected + "T00:00:00");
  const monthFirst = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), 1);
  const gridStart = startOfWeek(monthFirst);
  const monthCells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  const shiftWeek = (n: number) => {
    const next = addDays(weekStart, n * 7);
    setWeekStart(next);
    setSelected(iso(next));
  };
  const shiftMonth = (n: number) => {
    const d = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth() + n, 1);
    setSelected(iso(d));
    setWeekStart(startOfWeek(d));
  };

  const fmtDay = new Date(selected + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const rangeLabel =
    view === "week"
      ? `${weekDays[0].toLocaleDateString(undefined, { month: "short", day: "numeric" })} - ${weekDays[6].toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`
      : monthAnchor.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-7xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
      <PageHeader title="Study Planner" subtitle="Plan your week, set goals and track what you complete." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Calendar */}
          <section className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button type="button" className="btn-ghost !p-2" aria-label="Previous" onClick={() => (view === "week" ? shiftWeek(-1) : shiftMonth(-1))}>
                  <ChevronLeft size={16} />
                </button>
                <button type="button" className="btn-ghost !p-2" aria-label="Next" onClick={() => (view === "week" ? shiftWeek(1) : shiftMonth(1))}>
                  <ChevronRight size={16} />
                </button>
                <h2 className="ml-1 text-[15px] font-semibold">{rangeLabel}</h2>
              </div>
              <div className="inline-flex rounded-lg border border-line bg-soft p-0.5">
                {(["week", "month"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView(v)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-all ${view === v ? "bg-surface shadow-card" : "text-muted hover:text-ink"}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {view === "week" ? (
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {weekDays.map((d, i) => {
                  const key = iso(d);
                  const list = tasks.filter((t) => t.date === key);
                  const mins = list.reduce((s, t) => s + t.minutes, 0);
                  const isSel = key === selected;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelected(key)}
                      className={`rounded-xl border p-2 text-left transition-all sm:p-3 ${
                        isSel ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-line hover:border-primary/40 hover:bg-soft"
                      }`}
                    >
                      <div className="text-[11px] font-medium text-muted">{DAY[i]}</div>
                      <div className={`mt-0.5 text-lg font-semibold ${key === todayIso ? "text-primary" : ""}`}>{d.getDate()}</div>
                      <div className="mt-2 hidden text-[11px] text-muted sm:block">{list.length ? `${list.length} task${list.length > 1 ? "s" : ""}` : "Free"}</div>
                      <div className="mt-1 hidden text-[11px] font-medium sm:block">{mins ? `${(mins / 60).toFixed(1)}h` : "\u00a0"}</div>
                      <div className="mt-1.5 flex gap-0.5">
                        {list.slice(0, 4).map((t) => (
                          <span key={t.id} className={`h-1.5 w-1.5 rounded-full ${t.done ? "bg-success" : "bg-primary/60"}`} />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted">
                  {DAY.map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {monthCells.map((d) => {
                    const key = iso(d);
                    const count = tasks.filter((t) => t.date === key).length;
                    const inMonth = d.getMonth() === monthAnchor.getMonth();
                    const isSel = key === selected;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSelected(key);
                          setWeekStart(startOfWeek(d));
                        }}
                        className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                          isSel ? "bg-primary text-white" : key === todayIso ? "bg-primary/10 text-primary" : "hover:bg-soft"
                        } ${inMonth ? "" : "opacity-35"}`}
                      >
                        {d.getDate()}
                        <span className={`mt-0.5 h-1 w-1 rounded-full ${count ? (isSel ? "bg-white" : "bg-primary") : "bg-transparent"}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-line pt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="font-medium">Week completion</span>
                <span className="text-muted">
                  {(doneMin / 60).toFixed(1)}h of {(plannedMin / 60).toFixed(1)}h planned
                </span>
              </div>
              <ProgressBar value={plannedMin ? (doneMin / plannedMin) * 100 : 0} color="rgb(var(--success))" />
            </div>
          </section>

          {/* Daily schedule */}
          <section className="card p-5">
            <CardHeader
              title="Daily study schedule"
              subtitle={fmtDay}
              right={<span className="rounded-full bg-soft px-2.5 py-1 text-xs text-muted">{dayTasks.length} sessions</span>}
            />
            {dayTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line py-10 text-center">
                <CalendarDays size={22} className="mx-auto text-muted" />
                <p className="mt-2 text-sm text-muted">Nothing planned for this day. Add a session below.</p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {dayTasks.map((t) => (
                  <li key={t.id} className={`flex items-center gap-3 rounded-xl border border-line p-3 transition-colors ${t.done ? "bg-soft/60" : "hover:bg-soft/50"}`}>
                    <button
                      type="button"
                      onClick={() => toggle(t.id)}
                      aria-label={t.done ? "Mark as not done" : "Mark as done"}
                      aria-pressed={t.done}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        t.done ? "border-success bg-success text-white" : "border-line hover:border-primary"
                      }`}
                    >
                      {t.done && <Check size={14} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className={`truncate text-sm font-medium ${t.done ? "text-muted line-through" : ""}`}>{t.title}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                        <span>{t.subject}</span>
                        <span className="flex items-center gap-1">
                          <Clock size={11} /> {t.start} · {t.minutes} min
                        </span>
                      </div>
                    </div>
                    <button type="button" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`} className="rounded-md p-1.5 text-muted transition-colors hover:bg-soft hover:text-red-500">
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Add session */}
          <form className="card space-y-3.5 p-5" onSubmit={addTask}>
            <CardHeader title="Add study session" subtitle={`For ${fmtDay}`} />
            <div>
              <label className="label" htmlFor="p-subject">
                Subject
              </label>
              <select id="p-subject" className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="p-title">
                What will you study?
              </label>
              <input id="p-title" className="input" placeholder="e.g. Solve 10 array problems" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="p-start">
                  Start time
                </label>
                <input id="p-start" type="time" className="input" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="p-dur">
                  Duration
                </label>
                <select id="p-dur" className="input" value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) })}>
                  {[30, 45, 60, 90, 120, 180].map((m) => (
                    <option key={m} value={m}>
                      {m < 60 ? `${m} min` : `${m / 60} h`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full" disabled={!form.title.trim()}>
              <Plus size={16} /> Add session
            </button>
          </form>

          {/* Goals */}
          <section className="card p-5">
            <CardHeader title="Learning goals" subtitle={`${goals.filter((g) => g.done).length} of ${goals.length} achieved`} right={<Target size={18} className="text-primary" />} />
            <ul className="space-y-2">
              {goals.map((g) => (
                <li key={g.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1.5">
                  <button
                    type="button"
                    onClick={() => setGoals(goals.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))}
                    aria-pressed={g.done}
                    aria-label={g.done ? "Mark goal as open" : "Mark goal as achieved"}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${g.done ? "border-success bg-success text-white" : "border-line hover:border-primary"}`}
                  >
                    {g.done && <Check size={12} />}
                  </button>
                  <span className={`flex-1 text-sm ${g.done ? "text-muted line-through" : ""}`}>{g.text}</span>
                  <button
                    type="button"
                    aria-label="Delete goal"
                    onClick={() => setGoals(goals.filter((x) => x.id !== g.id))}
                    className="rounded p-1 text-muted opacity-0 transition-opacity hover:text-red-500 focus:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!goalText.trim()) return;
                setGoals([...goals, { id: uid(), text: goalText.trim(), done: false }]);
                setGoalText("");
              }}
            >
              <input className="input" placeholder="Add a learning goal" aria-label="New goal" value={goalText} onChange={(e) => setGoalText(e.target.value)} />
              <button type="submit" className="btn-ghost shrink-0" aria-label="Add goal" disabled={!goalText.trim()}>
                <Plus size={16} />
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
