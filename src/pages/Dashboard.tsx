import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquareText,
  Play,
  Target,
  TrendingUp,
} from "lucide-react";
import { greeting, useApp } from "../lib/app-context";
import { continueLearning, overview, recommended, weeklyActivity } from "../lib/data";
import { CardHeader, ProgressBar } from "../components/ui";

const stats = [
  { label: "Total learning hours", value: `${overview.hours}h`, delta: overview.hoursDelta, icon: Clock },
  { label: "Topics completed", value: String(overview.topics), delta: overview.topicsDelta, icon: CheckCircle2 },
  { label: "Quizzes attempted", value: String(overview.quizzes), delta: overview.quizzesDelta, icon: BookOpen },
  { label: "Average quiz score", value: `${overview.avgScore}%`, delta: overview.avgScoreDelta, icon: Target },
];

const quickActions = [
  { to: "/tutor", label: "Ask AI Tutor", hint: "Get instant explanations", icon: MessageSquareText },
  { to: "/notes", label: "Generate Notes", hint: "Structured study notes", icon: FileText },
  { to: "/quiz", label: "Create Quiz", hint: "Test your knowledge", icon: BookOpen },
  { to: "/planner", label: "Plan Study Session", hint: "Organise your week", icon: CalendarPlus },
];

export default function Dashboard() {
  const { profile } = useApp();
  const [active, setActive] = useState<number | null>(null);
  const weekTotal = weeklyActivity.reduce((s, d) => s + d.hours, 0);
  const goal = 20;
  const best = Math.max(...weeklyActivity.map((d) => d.hours));

  return (
    <div className="mx-auto max-w-7xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
      <div className="mb-7">
        <h1 className="text-[28px] font-semibold tracking-tight">
          {greeting()}, {profile.name}!
        </h1>
        <p className="mt-1 text-[15px] text-muted">Ready to make progress with your learning today?</p>
      </div>

      {/* Learning overview */}
      <section aria-label="Learning overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, delta, icon: Icon }) => (
          <div key={label} className="card p-5 transition-shadow hover:shadow-pop">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">{label}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon size={18} />
              </span>
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
            <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-success">
              <TrendingUp size={13} /> {delta}
            </div>
          </div>
        ))}
      </section>

      {/* Quick actions */}
      <section aria-label="Quick actions" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {quickActions.map(({ to, label, hint, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="card group flex items-center gap-3 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-pop"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              <Icon size={19} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{label}</span>
              <span className="block truncate text-xs text-muted">{hint}</span>
            </span>
          </Link>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Weekly activity */}
        <section className="card p-5 xl:col-span-3">
          <CardHeader
            title="Weekly learning activity"
            subtitle="Daily learning hours this week"
            right={
              <div className="text-right">
                <div className="text-lg font-semibold">{weekTotal.toFixed(1)}h</div>
                <div className="text-xs text-muted">of {goal}h goal</div>
              </div>
            }
          />
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "rgb(var(--muted))", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "rgb(var(--muted))", fontSize: 12 }} unit="h" />
                <Tooltip
                  cursor={{ fill: "rgb(var(--soft))" }}
                  formatter={(v: number) => [`${v} hours`, "Learning"]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid rgb(var(--line))",
                    background: "rgb(var(--surface))",
                    color: "rgb(var(--ink))",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="hours"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                  onMouseLeave={() => setActive(null)}
                >
                  {weeklyActivity.map((d, i) => (
                    <Cell
                      key={d.day}
                      fill={d.hours === best ? "rgb(var(--primary))" : "rgb(var(--primary) / 0.35)"}
                      opacity={active === null || active === i ? 1 : 0.6}
                      onMouseEnter={() => setActive(i)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium">Weekly progress</span>
              <span className="text-muted">{Math.round((weekTotal / goal) * 100)}%</span>
            </div>
            <ProgressBar value={(weekTotal / goal) * 100} />
          </div>
        </section>

        {/* Continue learning */}
        <section className="card p-5 xl:col-span-2">
          <CardHeader title="Continue learning" subtitle="Pick up where you left off" />
          <ul className="space-y-3">
            {continueLearning.map((t) => (
              <li key={t.id} className="rounded-xl border border-line p-3.5 transition-colors hover:bg-soft/60">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{t.title}</div>
                    <div className="mt-0.5 text-xs text-muted">
                      {t.subject} · {t.lastStudied}
                    </div>
                  </div>
                  <Link
                    to="/tutor"
                    className="flex shrink-0 items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-white"
                  >
                    <Play size={12} /> Continue
                  </Link>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <ProgressBar value={t.progress} className="flex-1" />
                  <span className="w-9 text-right text-xs font-medium text-muted">{t.progress}%</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recommended topics */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Recommended topics</h2>
          <span className="text-xs text-muted">Based on your recent activity</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {recommended.map((r) => (
            <Link
              key={r.title}
              to="/tutor"
              className="card group p-4 transition-all hover:-translate-y-0.5 hover:shadow-pop"
            >
              <div
                className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold text-white"
                style={{ background: r.color }}
              >
                {r.title.charAt(0)}
              </div>
              <div className="text-sm font-semibold">{r.title}</div>
              <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-muted">{r.blurb}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-muted">
                <span>
                  {r.level} · {r.lessons} lessons
                </span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
