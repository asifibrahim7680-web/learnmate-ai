import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Flame, Target, TrendingUp } from "lucide-react";
import { CardHeader, PageHeader, ProgressBar, Segmented } from "../components/ui";
import { completedTopics, monthlyActivity, overview, quizHistory, streak, subjectProgress, weeklyActivity } from "../lib/data";

const axis = { fill: "rgb(var(--muted))", fontSize: 12 };
const tip = {
  borderRadius: 10,
  border: "1px solid rgb(var(--line))",
  background: "rgb(var(--surface))",
  color: "rgb(var(--ink))",
  fontSize: 12,
};

const performance = [
  { week: "W1", score: 72, hours: 12 },
  { week: "W2", score: 76, hours: 14 },
  { week: "W3", score: 79, hours: 13 },
  { week: "W4", score: 81, hours: 17 },
  { week: "W5", score: 84, hours: 16 },
  { week: "W6", score: 86, hours: 19 },
];

export default function Analytics() {
  const [range, setRange] = useState<"week" | "month">("week");
  const activity = range === "week" ? weeklyActivity.map((d) => ({ label: d.day, hours: d.hours })) : monthlyActivity.map((d) => ({ label: d.week, hours: d.hours }));
  const total = activity.reduce((s, d) => s + d.hours, 0);

  const summary = [
    { label: "Learning streak", value: `${streak.current} days`, sub: `Best: ${streak.best} days`, icon: Flame },
    { label: "Average quiz score", value: `${overview.avgScore}%`, sub: "+4% vs last month", icon: Target },
    { label: "Topics completed", value: String(overview.topics), sub: "+5 this week", icon: CheckCircle2 },
    { label: "Total hours", value: `${overview.hours}h`, sub: "+12.4 h this week", icon: TrendingUp },
  ];

  return (
    <div className="mx-auto max-w-7xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
      <PageHeader title="Progress Analytics" subtitle="Understand how your learning is trending." />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between text-sm text-muted">
              {label}
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon size={18} />
              </span>
            </div>
            <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
            <div className="mt-1 text-xs text-muted">{sub}</div>
          </div>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Learning performance */}
        <section className="card p-5">
          <CardHeader title="Learning performance" subtitle="Quiz score trend against study hours" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performance} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="perf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(var(--primary))" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="rgb(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tick={axis} />
                <YAxis domain={[60, 100]} tickLine={false} axisLine={false} tick={axis} unit="%" />
                <Tooltip contentStyle={tip} formatter={(v: number) => [`${v}%`, "Avg score"]} />
                <Area type="monotone" dataKey="score" stroke="rgb(var(--primary))" strokeWidth={2.5} fill="url(#perf)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Weekly / monthly activity */}
        <section className="card p-5">
          <CardHeader
            title="Learning activity"
            subtitle={`${total.toFixed(1)} hours ${range === "week" ? "this week" : "this month"}`}
            right={
              <Segmented
                options={[
                  { value: "week", label: "Weekly" },
                  { value: "month", label: "Monthly" },
                ]}
                value={range}
                onChange={setRange}
              />
            }
          />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axis} />
                <YAxis tickLine={false} axisLine={false} tick={axis} unit="h" />
                <Tooltip cursor={{ fill: "rgb(var(--soft))" }} contentStyle={tip} formatter={(v: number) => [`${v} hours`, "Learning"]} />
                <Bar dataKey="hours" fill="rgb(var(--secondary))" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Quiz performance */}
        <section className="card p-5">
          <CardHeader title="Quiz performance" subtitle="Score per quiz (last 8 attempts)" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={quizHistory} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
                <XAxis dataKey="quiz" tickLine={false} axisLine={false} tick={{ ...axis, fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis domain={[50, 100]} tickLine={false} axisLine={false} tick={axis} unit="%" />
                <Tooltip contentStyle={tip} formatter={(v: number) => [`${v}%`, "Score"]} />
                <Line type="monotone" dataKey="score" stroke="rgb(var(--success))" strokeWidth={2.5} dot={{ r: 4, fill: "rgb(var(--success))" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Subject progress */}
        <section className="card p-5">
          <CardHeader title="Subject-wise progress" subtitle="Syllabus coverage by subject" />
          <ul className="space-y-4">
            {subjectProgress.map((s) => (
              <li key={s.subject}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-muted">{s.progress}%</span>
                </div>
                <ProgressBar value={s.progress} color={s.color} />
              </li>
            ))}
          </ul>
        </section>

        {/* Streak */}
        <section className="card p-5">
          <CardHeader
            title="Learning streak"
            subtitle="Last 28 days"
            right={
              <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                <Flame size={15} /> {streak.current} days
              </div>
            }
          />
          <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="Activity heatmap for the last 28 days">
            {streak.heat.map((v, i) => (
              <div
                key={i}
                title={v ? `${v} session${v > 1 ? "s" : ""}` : "No activity"}
                className="aspect-square rounded-md"
                style={{ background: v === 0 ? "rgb(var(--soft))" : `rgb(var(--primary) / ${0.25 + v * 0.25})` }}
              />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted">
            Less
            {[0, 1, 2, 3].map((v) => (
              <span key={v} className="h-3 w-3 rounded-sm" style={{ background: v === 0 ? "rgb(var(--soft))" : `rgb(var(--primary) / ${0.25 + v * 0.25})` }} />
            ))}
            More
          </div>
        </section>

        {/* Completed topics */}
        <section className="card p-5">
          <CardHeader title="Completed topics" subtitle={`${overview.topics} topics finished so far`} />
          <ul className="divide-y divide-line">
            {completedTopics.map((t) => (
              <li key={t.topic} className="flex items-center gap-3 py-2.5">
                <CheckCircle2 size={18} className="shrink-0 text-success" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{t.topic}</div>
                  <div className="text-xs text-muted">{t.subject}</div>
                </div>
                <span className="text-xs text-muted">{t.date}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
